import { createClient, type MyStatus } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRead, clarityRead, deadlineFromNow, failureKind, prefilter, withTally } from "@/lib/clarity/engine";
import { RULES, type RuleId, stripClutter } from "@/lib/clarity/guardrails";
import { PROMPT_VERSION } from "@/lib/clarity/prompt";
import { fromRow, toEngine, type WhatMattersRow } from "@/lib/luclara/what-matters";
import type { ProfileDetails, ReadRequest, ReadResponse } from "@/lib/clarity/types";
import {
  BIG_SIS_TIPS,
  CHECK_CUT_OFF,
  CHECK_MULTIPLE,
  CHECK_SHORT,
  NO_READS,
  NOT_A_PROFILE,
  SHORT_PROFILE_TIP,
  SIDEWAYS,
  TOO_LONG,
} from "@/lib/luclara/voice";

// One read: pre-filter, Clarity Engine, output check. Allow time for all three.
export const maxDuration = 120;

// A second look needs time for the read (~20 s) and the review (~5 s)
const RETAKE_MIN_MS = 40_000;

const MAX_CHARS = 20_000;
// Under this many words, a profile gets the short-profile note and tip
const SHORT_PROFILE_WORDS = 80;

// Reliability log entries (migration 0005). Until that migration runs, the
// insert fails quietly and nothing else is affected.
type SystemEvent = "SYS-RECOVERED" | "SYS-RETAKE" | "SYS-PAGE" | "SYS-BUSY" | "SYS-LIMIT" | "SYS-FAIL";

const reply = (body: ReadResponse, status = 200) => Response.json(body, { status });
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

// POST /api/read
// Profile text and details are processed and discarded. Nothing about the
// profile is stored or logged; the guardrail log records rule IDs only.
export async function POST(request: Request) {
  const tally = { recovered: 0 };
  return withTally(tally, () => handle(request, tally));
}

async function handle(request: Request, tally: { recovered: number }) {
  // Everything must finish inside Vercel's limit, so a slow read still ends
  // with a message and a refund rather than being cut off.
  const started = Date.now();
  const deadline = deadlineFromNow();

  // 1. Signed in?
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return reply({ status: "error", message: "Please sign in again." }, 401);

  // 2. Sensible input?
  let body: ReadRequest;
  try {
    body = (await request.json()) as ReadRequest;
  } catch {
    return reply({ status: "invalid", message: NOT_A_PROFILE }, 400);
  }
  const raw = typeof body.text === "string" ? body.text : "";
  if (raw.length > MAX_CHARS) return reply({ status: "invalid", message: TOO_LONG });
  const { text, stripped } = stripClutter(raw);
  if (!text) return reply({ status: "invalid", message: NOT_A_PROFILE });
  const details = sanitizeDetails(body.details);
  const confirmed = body.confirmed === true;
  const again = body.again === true;

  const admin = createAdminClient();
  const log = (layer: "prefilter" | "output_check" | "paste_check" | "system", rules: (RuleId | SystemEvent)[]) =>
    rules.length
      ? admin
          .from("guardrail_events")
          .insert(rules.map((rule_id) => ({ layer, rule_id, prompt_version: PROMPT_VERSION })))
          .then(
            ({ error }) => {
              // Never block a read over logging, but never fail silently either
              if (error) console.error("guardrail log failed:", error.message);
            },
            (err: unknown) => console.error("guardrail log failed:", err instanceof Error ? err.message : err),
          )
      : Promise.resolve();

  try {
    // 3. Any reads left? Check before spending anything on the AI.
    const { data: statusData } = await supabase.rpc("get_my_status");
    const status = statusData as MyStatus | null;
    if (!status || status.reads_remaining < 1) return reply({ status: "no_reads", message: NO_READS });

    if (stripped > 0) await log("prefilter", [RULES.PF_CLUTTER]);

    // 4. Paste checks. These never use up a read (UI Guidelines ADR).
    const { data: setting } = await admin
      .from("app_settings")
      .select("value")
      .eq("key", "short_paste_words")
      .maybeSingle();
    const shortWords = Number(setting?.value ?? 40) || 40;
    if (!confirmed && wordCount(text) < shortWords) {
      await log("paste_check", [RULES.PC_SHORT]);
      return reply({ status: "check", check: "short", message: CHECK_SHORT });
    }

    // 5. Guardrail layer 1: pre-filter
    const pf = await prefilter(text, deadline);
    await log("prefilter", pf.rules);
    if (!pf.looksLikeProfile) return reply({ status: "invalid", message: NOT_A_PROFILE });
    if (!confirmed && pf.possiblyCutOff) {
      await log("paste_check", [RULES.PF_CUTOFF]);
      return reply({ status: "check", check: "cut_off", message: CHECK_CUT_OFF });
    }
    if (!confirmed && pf.multipleProfiles) {
      await log("paste_check", [RULES.PC_MULTI]);
      return reply({ status: "check", check: "multiple", message: CHECK_MULTIPLE });
    }

    // 6. Use one read. Taken now so two tabs can't both spend the last one;
    //    given back below if anything fails.
    const { data: eventId, error: consumeError } = await admin.rpc("consume_read", { p_user_id: userId });
    if (consumeError) {
      if (consumeError.message?.includes("NO_READS_REMAINING"))
        return reply({ status: "no_reads", message: NO_READS });
      throw consumeError;
    }

    try {
      // 7. Guardrail layer 2 (prompt) and the read, weighed against
      //    "What matters to me" when the user has shared it
      const whatMatters = await loadWhatMatters(admin, userId);
      let checked = await checkRead(await clarityRead(pf.text, details, whatMatters, deadline), !!whatMatters, deadline);
      await log("output_check", checked.rules);

      // 8. Guardrail layer 3: output check. If the review trimmed too much
      //    for the read to stand on its own, she takes one more look when
      //    there's time, rather than sending the user back to try again.
      if ("failed" in checked && deadline - Date.now() > RETAKE_MIN_MS) {
        await log("system", ["SYS-RETAKE"]);
        checked = await checkRead(await clarityRead(pf.text, details, whatMatters, deadline), !!whatMatters, deadline);
        await log("output_check", checked.rules);
      }
      if ("failed" in checked) throw new Error("Read failed the output check");

      // 9. Big Sis Tip: the short-profile tip when it fits, otherwise
      //    every second read, working through the bank in order.
      const { count } = await admin
        .from("read_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId);
      const n = count ?? 1;
      // "Short" is counted, not guessed: the model's own flag drifted (a
      // 111-word profile was called short on Dec 12)
      const isShort = wordCount(text) < SHORT_PROFILE_WORDS;
      const bigSisTip = isShort
        ? SHORT_PROFILE_TIP
        : n % 2 === 0
          ? BIG_SIS_TIPS[(n / 2 - 1) % BIG_SIS_TIPS.length]
          : null;

      const sys: SystemEvent[] = [];
      if (tally.recovered) sys.push("SYS-RECOVERED");
      if (again) sys.push("SYS-PAGE");
      await log("system", sys);

      const { data: after } = await supabase.rpc("get_my_status");
      return reply({
        status: "ok",
        shortProfile: isShort,
        read: { ...checked.read, bigSisTip },
        readsRemaining: (after as MyStatus | null)?.reads_remaining ?? Math.max(0, status.reads_remaining - 1),
      });
    } catch (err) {
      // Give the read back: a failure on our end never costs the user
      await admin.from("read_events").delete().eq("id", eventId as string);
      throw err;
    }
  } catch (err) {
    // Never the profile: just what failed and how long the read had run
    console.error(
      `read failed after ${Math.round((Date.now() - started) / 1000)} s:`,
      err instanceof Error ? err.message : "unknown error",
    );
    // The output check already logged OC-FAIL; everything else gets its kind
    if (!(err instanceof Error && err.message === "Read failed the output check"))
      await log("system", [failureKind(err)]);
    return reply({ status: "error", message: SIDEWAYS }, 500);
  }
}

// The user's own "What matters to me". A read never fails over it: if it
// can't be loaded, the read simply goes ahead without it.
async function loadWhatMatters(admin: ReturnType<typeof createAdminClient>, userId: string) {
  const { data, error } = await admin
    .from("what_matters")
    .select("i_am, looking_for, matters_most, weekends, my_pause_points")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.error("what_matters load failed:", error.message);
    return undefined;
  }
  return data ? toEngine(fromRow(data as WhatMattersRow)) : undefined;
}

// Accept only the known options; anything else is dropped.
function sanitizeDetails(d: unknown): ProfileDetails | undefined {
  if (!d || typeof d !== "object") return undefined;
  const x = d as Record<string, unknown>;
  const pickOne = <T extends string>(v: unknown, allowed: readonly T[]) =>
    allowed.includes(v as T) ? (v as T) : undefined;
  const age = Number(x.age);
  const area = typeof x.area === "string" ? x.area.trim().slice(0, 60) : "";
  return {
    from: pickOne(x.from, ["woman", "man", "unstated"] as const),
    age: Number.isInteger(age) && age >= 18 && age <= 110 ? age : undefined,
    maritalStatus: pickOne(x.maritalStatus, ["never_married", "divorced", "separated", "widowed", "unstated"] as const),
    hasChildren: pickOne(x.hasChildren, ["yes", "no", "unstated"] as const),
    lookingFor: pickOne(x.lookingFor, ["friendship", "dating", "long_term", "unstated"] as const),
    area: area || undefined,
  };
}
