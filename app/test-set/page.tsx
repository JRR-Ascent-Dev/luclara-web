"use client";

import { useState } from "react";
import forms from "../forms.module.css";
import { TEST_SET } from "@/lib/clarity/test-set";
import type { CheckResult, ReadForCheck } from "@/lib/clarity/test-check";
import { readToText } from "@/lib/clarity/test-check";

// The test set runner: guardrail layer 4. Test copies only; the API refuses
// on the live site. Runs every case through the full engine and scores it.

type Result =
  | { state: "running" }
  | {
      state: "done";
      status: "ok" | "failed_output_check" | "error";
      ms: number;
      promptVersion?: string;
      read?: ReadForCheck;
      scores?: CheckResult[];
      rules?: string[];
      removed?: { id: string; rule: string; text: string }[];
      prefilter?: { rules: string[]; cutOff: boolean; looksLikeProfile: boolean };
      error?: string;
    };

const CONCURRENCY = 3;

export default function TestSetPage() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState("");

  async function runOne(id: string) {
    setResults((r) => ({ ...r, [id]: { state: "running" } }));
    try {
      const res = await fetch("/api/test-set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.status === 401) throw new Error("Not signed in. Sign in on this test copy first.");
      if (res.status === 404) throw new Error("The test set only runs on test copies, not the live site.");
      const data = await res.json();
      setResults((r) => ({ ...r, [id]: { state: "done", ...data } }));
    } catch (e) {
      setResults((r) => ({
        ...r,
        [id]: { state: "done", status: "error", ms: 0, error: e instanceof Error ? e.message : "failed" },
      }));
    }
  }

  async function runAll() {
    setRunning(true);
    const queue = TEST_SET.map((t) => t.id);
    const worker = async () => {
      while (queue.length) await runOne(queue.shift()!);
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    setRunning(false);
  }

  const done = TEST_SET.map((t) => results[t.id]).filter((r): r is Extract<Result, { state: "done" }> => r?.state === "done");
  const checksRun = done.flatMap((r) => r.scores ?? []);
  const checksPassed = checksRun.filter((c) => c.pass).length;
  const version = done.find((r) => r.promptVersion)?.promptVersion;

  function summary(withReads: boolean) {
    const lines = [`LuClara test set, prompt version ${version ?? "?"}, ${new Date().toLocaleString()}`];
    lines.push(`Checks passed: ${checksPassed} of ${checksRun.length}`, "");
    for (const t of TEST_SET) {
      const r = results[t.id];
      if (!r || r.state !== "done") { lines.push(`${t.id}: not run`); continue; }
      if (r.status !== "ok") { lines.push(`${t.id}: ${r.status.toUpperCase()} ${r.error ?? (r.rules ?? []).join(" ")}`); continue; }
      const failed = (r.scores ?? []).filter((c) => !c.pass);
      lines.push(`${t.id}: ${failed.length ? "FAIL " + failed.map((c) => c.name + (c.detail ? ` (${c.detail})` : "")).join("; ") : "pass"}  [${Math.round(r.ms / 1000)}s]`);
      if (withReads && r.read) lines.push(readToText(r.read).replace(/\n+/g, " / "), "");
    }
    return lines.join("\n");
  }

  async function copy(withReads: boolean) {
    await navigator.clipboard.writeText(summary(withReads));
    setCopied(withReads ? "Summary with reads copied" : "Summary copied");
    setTimeout(() => setCopied(""), 3000);
  }

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontFamily: "var(--serif)", fontSize: "2rem" }}>LuClara test set</h1>
      <p className={forms.hint}>
        {TEST_SET.length} fictional profiles, each checking a rule or tuning note. Runs on test copies only, uses no reads,
        and costs a few cents of AI per profile. Run the whole set before any prompt or model change goes live.
      </p>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", margin: "1rem 0" }}>
        <button className={forms.button} onClick={runAll} disabled={running}>
          <span className={forms.buttonWarm}>{running ? "Running…" : "Run all"}</span>
        </button>
        <button className={forms.button} onClick={() => copy(false)} disabled={!done.length}>
          <span className={forms.buttonWarm}>Copy summary</span>
        </button>
        <button className={forms.button} onClick={() => copy(true)} disabled={!done.length}>
          <span className={forms.buttonWarm}>Copy summary with reads</span>
        </button>
        {copied && <span className={forms.hint} style={{ alignSelf: "center" }}>{copied}</span>}
      </div>

      {done.length > 0 && (
        <p style={{ fontSize: "1.2rem", margin: "0.5rem 0 1rem" }}>
          <strong>{checksPassed} of {checksRun.length}</strong> checks passed · prompt version {version ?? "?"}
        </p>
      )}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid var(--line)" }}>
            <th style={{ padding: "0.5rem" }}>Profile</th>
            <th style={{ padding: "0.5rem" }}>Result</th>
            <th style={{ padding: "0.5rem" }}></th>
          </tr>
        </thead>
        <tbody>
          {TEST_SET.map((t) => {
            const r = results[t.id];
            const failed = r?.state === "done" ? (r.scores ?? []).filter((c) => !c.pass) : [];
            const ok = r?.state === "done" && r.status === "ok" && failed.length === 0;
            return (
              <tr key={t.id} style={{ borderBottom: "1px solid var(--line)", verticalAlign: "top" }}>
                <td style={{ padding: "0.6rem 0.5rem", width: "38%" }}>
                  <strong>{t.title}</strong>
                  <div className={forms.hint}>{t.checks}</div>
                </td>
                <td style={{ padding: "0.6rem 0.5rem" }}>
                  {!r && <span className={forms.hint}>Not run</span>}
                  {r?.state === "running" && <span>Reading…</span>}
                  {r?.state === "done" && (
                    <>
                      <span style={{ fontWeight: 700, color: ok ? "#2f6b22" : "#a3341f" }}>
                        {r.status === "ok" ? (ok ? "✓ Pass" : `✗ ${failed.length} failed`) : r.status === "error" ? "Error" : "Failed output check"}
                      </span>
                      <span className={forms.hint}> · {Math.round(r.ms / 1000)}s</span>
                      {failed.map((c) => (
                        <div key={c.name} style={{ color: "#a3341f" }}>✗ {c.name}{c.detail ? `: ${c.detail}` : ""}</div>
                      ))}
                      {r.error && <div style={{ color: "#a3341f" }}>{r.error}</div>}
                      {r.removed && r.removed.length > 0 && (
                        <div style={{ marginTop: "0.3rem", fontSize: "0.85rem" }}>
                          <strong>Lines the output check removed:</strong>
                          <ul style={{ paddingLeft: "1.2rem", margin: "0.2rem 0" }}>
                            {r.removed.map((x, i) => (
                              <li key={i}>
                                <strong>{x.rule}</strong> ({x.id}): {x.text}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {r.read && (
                        <details style={{ marginTop: "0.4rem" }}>
                          <summary style={{ cursor: "pointer" }}>Show the read</summary>
                          <ReadDump read={r.read} />
                        </details>
                      )}
                    </>
                  )}
                </td>
                <td style={{ padding: "0.6rem 0.5rem", width: 90 }}>
                  <button className={forms.secondary} onClick={() => runOne(t.id)} disabled={running || r?.state === "running"}>
                    Run
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}

function ReadDump({ read }: { read: ReadForCheck }) {
  const block = (label: string, items: string[]) =>
    items.length ? (
      <div style={{ marginTop: "0.4rem" }}>
        <strong>{label}</strong>
        <ul style={{ paddingLeft: "1.2rem" }}>{items.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </div>
    ) : null;
  return (
    <div style={{ background: "#fffdf9", border: "1px solid var(--line)", borderRadius: 8, padding: "0.75rem", marginTop: "0.4rem" }}>
      <p>{read.firstImpression}</p>
      <p><strong>Overall feel:</strong> {read.overallFeel}</p>
      {block("How this lines up", read.linesUp.map((x) => `${x.kind}: ${x.text}`))}
      {block("Bright Spots", read.brightSpots)}
      {block("Pause Points", read.pausePoints)}
      {block("Go-Slow Signals", read.goSlowSignals)}
      {block("Conversation Starters", read.cues)}
      {read.yourMove && <p style={{ marginTop: "0.4rem" }}><strong>Your move:</strong> {read.yourMove}</p>}
    </div>
  );
}
