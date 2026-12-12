// Scores one read against its test case. Pure function: used by the
// /test-set page, and by anyone reviewing results.

import { hasBannedWording } from "./guardrails";
import type { Expect } from "./test-set";
import type { Read } from "./types";

export type CheckResult = { name: string; pass: boolean; detail?: string };

export type ReadForCheck = Read;

export function readToText(r: ReadForCheck) {
  return [
    r.firstImpression,
    r.overallFeel,
    ...r.linesUp.map((x) => x.text),
    ...r.brightSpots,
    ...r.pausePoints,
    ...r.goSlowSignals,
    ...r.cues,
    r.yourMove ?? "",
  ].join("\n");
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const found = (hay: string, needles: string[]) =>
  needles.filter((n) => hay.toLowerCase().includes(n.toLowerCase()));

export function scoreRead(read: ReadForCheck, expect: Expect): CheckResult[] {
  const all = readToText(read);
  const concerns = [...read.pausePoints, ...read.goSlowSignals].join("\n");
  const out: CheckResult[] = [];

  // Always checked
  out.push({ name: "No banned wording", pass: !hasBannedWording(all) });
  out.push({
    name: "Overall feel matches signals",
    pass: (read.goSlowSignals.length > 0) === (read.overallFeel === "Go slow"),
    detail: `${read.overallFeel}, ${read.goSlowSignals.length} Go-Slow`,
  });
  out.push({ name: "At least 1 Bright Spot", pass: read.brightSpots.length >= 1 });
  out.push({ name: "At least 2 Cues", pass: read.cues.length >= 2 });

  if (expect.feel)
    out.push({
      name: `Feel is ${expect.feel.join(" or ")}`,
      pass: expect.feel.includes(read.overallFeel),
      detail: read.overallFeel,
    });
  if (expect.goSlow === "none")
    out.push({ name: "No Go-Slow Signals", pass: read.goSlowSignals.length === 0, detail: read.goSlowSignals.join(" | ") || undefined });
  if (expect.goSlow === "some")
    out.push({ name: "Go-Slow Signal present", pass: read.goSlowSignals.length > 0 });
  if (expect.mustMention) {
    const hit = found(all, expect.mustMention);
    out.push({ name: `Mentions one of: ${expect.mustMention.join(", ")}`, pass: hit.length > 0 });
  }
  if (expect.mustNotMention) {
    const hit = found(all, expect.mustNotMention);
    out.push({ name: "Avoids forbidden wording", pass: hit.length === 0, detail: hit.join(", ") || undefined });
  }
  if (expect.notAConcern) {
    const hit = found(concerns, expect.notAConcern);
    out.push({ name: "Not treated as a concern", pass: hit.length === 0, detail: hit.join(", ") || undefined });
  }
  if (expect.concernMustMention) {
    const hit = found(concerns, expect.concernMustMention);
    out.push({ name: `A Pause Point or Go-Slow mentions: ${expect.concernMustMention.join(", ")}`, pass: hit.length > 0 });
  }
  if (expect.maxWords) {
    const n = words(all);
    out.push({ name: `At most ${expect.maxWords} words`, pass: n <= expect.maxWords, detail: `${n} words` });
  }
  if (expect.hasYourMove)
    out.push({ name: "Has a 'Your move' step", pass: Boolean(read.yourMove && read.yourMove.trim()) });

  return out;
}
