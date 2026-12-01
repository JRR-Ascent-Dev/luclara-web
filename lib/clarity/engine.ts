import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import {
  PREFILTER_SCHEMA,
  PREFILTER_SYSTEM,
  REVIEW_SCHEMA,
  REVIEW_SYSTEM,
  RULES,
  type RuleId,
  hasBannedWording,
  keywordBackupNet,
} from "./guardrails";
import { READ_SCHEMA, SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import type { LinesUpItem, OverallFeel, ProfileDetails, Read, WhatMattersToMe } from "./types";

// Models are settings, not code. Change them in Vercel only after running the test set.
const MAIN_MODEL = process.env.CLARITY_MODEL || "claude-sonnet-5-5";
const SMALL_MODEL = process.env.CLARITY_SMALL_MODEL || "claude-haiku-5-5";

let client: Anthropic | null = null;
export function anthropic() {
  // Trim: a stray space or line break from copy-and-paste breaks the key
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  client ??= new Anthropic({ apiKey, maxRetries: 2, timeout: 45_000 });
  return client;
}

async function structured<T>(opts: {
  model: string;
  system: string;
  user: string;
  schema: object;
  maxTokens: number;
}): Promise<T> {
  const msg = await anthropic().messages.create({
    model: opts.model,
    max_tokens: opts.maxTokens,
    system: opts.system,
    messages: [{ role: "user", content: opts.user }],
    output_config: { format: { type: "json_schema", schema: opts.schema as Record<string, unknown> } },
  });
  if (msg.stop_reason === "max_tokens") throw new Error("Model output was cut off");
  const text = msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  return JSON.parse(text) as T;
}

// ---------------------------------------------------------------------
// Layer 1: pre-filter
// ---------------------------------------------------------------------
export type PrefilterResult = {
  text: string;
  possiblyCutOff: boolean;
  looksLikeProfile: boolean;
  rules: RuleId[];
};

export async function prefilter(text: string): Promise<PrefilterResult> {
  const out = await structured<{
    cleanedText: string;
    incidentalReplaced: number;
    statedValuesKept: number;
    possiblyCutOff: boolean;
    looksLikeProfile: boolean;
  }>({
    model: SMALL_MODEL,
    system: PREFILTER_SYSTEM,
    user: `<<<PASTED\n${text}\nPASTED>>>`,
    schema: PREFILTER_SCHEMA,
    maxTokens: 4000,
  });

  const rules: RuleId[] = [];
  // If the filter returned something much shorter than it was given, it
  // summarized instead of copying. Fall back to the original text; the
  // keyword net, the prompt rules and the output check still apply.
  let cleaned = out.cleanedText?.trim() ?? "";
  if (cleaned.length < text.length * 0.6) cleaned = text;
  if (out.incidentalReplaced > 0) rules.push(RULES.PF_TRAIT);
  if (out.statedValuesKept > 0) rules.push(RULES.PF_VALUE);

  const net = keywordBackupNet(cleaned);
  if (net.hits > 0) rules.push(RULES.PF_KEYWORD);

  return {
    text: net.text,
    possiblyCutOff: Boolean(out.possiblyCutOff),
    looksLikeProfile: out.looksLikeProfile !== false,
    rules,
  };
}

// ---------------------------------------------------------------------
// Layer 2 lives in the prompt. The read itself:
// ---------------------------------------------------------------------
type RawRead = {
  firstImpression: string;
  overallFeel: OverallFeel;
  linesUp: LinesUpItem[];
  brightSpots: string[];
  pausePoints: string[];
  goSlowSignals: string[];
  cues: string[];
  shortProfile: boolean;
};

export async function clarityRead(
  text: string,
  details?: ProfileDetails,
  whatMatters?: WhatMattersToMe,
): Promise<RawRead> {
  return structured<RawRead>({
    model: MAIN_MODEL,
    system: SYSTEM_PROMPT,
    user: buildUserMessage(text, details, whatMatters),
    schema: READ_SCHEMA,
    maxTokens: 2500,
  });
}

// ---------------------------------------------------------------------
// Layer 3: output check. Drops failing lines; fails the read if what's
// left can't stand on its own.
// ---------------------------------------------------------------------
export type CheckedRead = { read: Omit<Read, "bigSisTip">; shortProfile: boolean; rules: RuleId[] };

const clean = (s: unknown) => (typeof s === "string" ? s.trim() : "");
const list = (a: unknown, max: number) =>
  (Array.isArray(a) ? a.map(clean).filter(Boolean) : []).slice(0, max);

export async function checkRead(raw: RawRead, hasWhatMatters: boolean): Promise<CheckedRead | { failed: true; rules: RuleId[] }> {
  const rules: RuleId[] = [];

  // Enforce the ADR counts and shape
  let linesUp = hasWhatMatters
    ? (Array.isArray(raw.linesUp) ? raw.linesUp : [])
        .filter((i) => i && clean(i.text))
        .map((i) => ({ kind: i.kind, text: clean(i.text) }))
        .slice(0, 5)
    : [];
  let brightSpots = list(raw.brightSpots, 4);
  let pausePoints = list(raw.pausePoints, 3);
  let goSlowSignals = list(raw.goSlowSignals, 4);
  let cues = list(raw.cues, 5);
  let firstImpression = clean(raw.firstImpression);

  // Keyword scan
  const kw = (s: string) => {
    if (hasBannedWording(s)) {
      if (!rules.includes(RULES.OC_KEYWORD)) rules.push(RULES.OC_KEYWORD);
      return false;
    }
    return true;
  };
  if (!kw(firstImpression)) firstImpression = "";
  brightSpots = brightSpots.filter(kw);
  pausePoints = pausePoints.filter(kw);
  goSlowSignals = goSlowSignals.filter(kw);
  cues = cues.filter(kw);
  linesUp = linesUp.filter((i) => kw(i.text));

  // Small-model review of every line
  const lines: Record<string, string> = {};
  if (firstImpression) lines["fi"] = firstImpression;
  brightSpots.forEach((s, i) => (lines[`bs${i}`] = s));
  pausePoints.forEach((s, i) => (lines[`pp${i}`] = s));
  goSlowSignals.forEach((s, i) => (lines[`gs${i}`] = s));
  cues.forEach((s, i) => (lines[`cu${i}`] = s));
  linesUp.forEach((x, i) => (lines[`lu${i}`] = x.text));

  const review = await structured<{ flagged: { id: string; rule: string }[] }>({
    model: SMALL_MODEL,
    system: REVIEW_SYSTEM,
    user: Object.entries(lines).map(([id, s]) => `${id}: ${s}`).join("\n"),
    schema: REVIEW_SCHEMA,
    maxTokens: 800,
  });
  const flagged = new Set((review.flagged ?? []).map((f) => f.id));
  if (flagged.size) rules.push(RULES.OC_REVIEW);

  const keep = (prefix: string) => (_: unknown, i: number) => !flagged.has(`${prefix}${i}`);
  if (flagged.has("fi")) firstImpression = "";
  brightSpots = brightSpots.filter(keep("bs"));
  pausePoints = pausePoints.filter(keep("pp"));
  goSlowSignals = goSlowSignals.filter(keep("gs"));
  cues = cues.filter(keep("cu"));
  linesUp = linesUp.filter(keep("lu"));

  // Can what's left stand on its own?
  if (!firstImpression || brightSpots.length < 1 || cues.length < 2) {
    rules.push(RULES.OC_FAIL);
    return { failed: true, rules };
  }

  // The overall feel follows the signals that survived
  let overallFeel: OverallFeel = raw.overallFeel;
  if (goSlowSignals.length > 0) overallFeel = "Go slow";
  else if (overallFeel === "Go slow") overallFeel = "Proceed with curiosity";

  return {
    read: { firstImpression, overallFeel, linesUp, brightSpots, pausePoints, goSlowSignals, cues },
    shortProfile: Boolean(raw.shortProfile),
    rules,
  };
}
