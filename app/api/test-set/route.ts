import { createClient } from "@/lib/supabase/server";
import { checkRead, clarityRead, deadlineFromNow, prefilter } from "@/lib/clarity/engine";
import { PROMPT_VERSION } from "@/lib/clarity/prompt";
import { TEST_SET } from "@/lib/clarity/test-set";
import { scoreRead, type ReadForCheck } from "@/lib/clarity/test-check";

export const maxDuration = 90;

// POST /api/test-set  { id }: runs one test case through the full Clarity
// Engine (pre-filter, read, output check) and scores it.
// Test copies only (404 on the live site), signed in only. Uses no reads and
// writes nothing to the database; costs a few cents of AI per case.
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return Response.json({ error: "Sign in first." }, { status: 401 });

  const { id } = (await request.json().catch(() => ({}))) as { id?: string };
  const tc = TEST_SET.find((t) => t.id === id);
  if (!tc) return Response.json({ error: "Unknown test case." }, { status: 400 });

  const started = Date.now();
  const deadline = deadlineFromNow();
  try {
    const pf = await prefilter(tc.text, deadline);
    const raw = await clarityRead(pf.text, tc.details, undefined, deadline);
    const checked = await checkRead(raw, false, deadline);
    const ms = Date.now() - started;
    if ("failed" in checked) {
      return Response.json({
        id: tc.id, promptVersion: PROMPT_VERSION, ms,
        status: "failed_output_check",
        prefilter: { rules: pf.rules, cutOff: pf.possiblyCutOff, looksLikeProfile: pf.looksLikeProfile, multipleProfiles: pf.multipleProfiles },
        rules: checked.rules,
        removed: checked.removed,
      });
    }
    const read: ReadForCheck = { ...checked.read, bigSisTip: null };
    return Response.json({
      id: tc.id, promptVersion: PROMPT_VERSION, ms,
      status: "ok",
      prefilter: { rules: pf.rules, cutOff: pf.possiblyCutOff, looksLikeProfile: pf.looksLikeProfile, multipleProfiles: pf.multipleProfiles },
      rules: checked.rules,
      removed: checked.removed,
      shortProfile: checked.shortProfile,
      read,
      scores: [
        ...scoreRead(read, tc.expect),
        ...(tc.expect.possiblyCutOff === undefined
          ? []
          : [{
              name: tc.expect.possiblyCutOff ? "Paste check catches a cut-off" : "No false 'cut off' alarm",
              pass: pf.possiblyCutOff === tc.expect.possiblyCutOff,
            }]),
        ...(tc.expect.multipleProfiles === undefined
          ? []
          : [{
              name: tc.expect.multipleProfiles ? "Paste check catches more than one profile" : "No false 'more than one profile' alarm",
              pass: pf.multipleProfiles === tc.expect.multipleProfiles,
            }]),
      ],
    });
  } catch (err) {
    return Response.json({
      id: tc.id, promptVersion: PROMPT_VERSION, ms: Date.now() - started,
      status: "error", error: err instanceof Error ? err.message : "unknown error",
    });
  }
}
