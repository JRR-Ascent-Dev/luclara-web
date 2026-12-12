"use client";

import Link from "next/link";
import { CLIPS, overallFeelClip } from "@/lib/luclara/clips";
import { HearButton, SoundToggle, useVoice } from "./Voice";
import { useEffect, useRef, useState, type ReactNode } from "react";
import forms from "@/app/forms.module.css";
import styles from "./ReadTable.module.css";
import { WarmButton } from "./WarmButton";
import type { ProfileDetails, Read, ReadResponse } from "@/lib/clarity/types";
import {
  AI_DISCLOSURE,
  CHECK_AGAIN,
  CHECK_ANYWAY,
  CHECK_YES,
  GUT_QUESTION,
  LABELS,
  LOADING_LINES,
  NO_GO_SLOW,
  NO_READS,
  AGAIN_HEADING,
  SLIDE_ACROSS_LINE,
  linesUpHeading,
  READ_HEADING,
  SIDEWAYS,
  SIGN_OFF,
  HOW_IT_WORKS,
  TOUCH_HOW_TO,
  SCREENSHOTS,
  WHAT_MATTERS,
  WHAT_TO_COPY,
} from "@/lib/luclara/voice";

type Stage =
  | { kind: "paste" }
  | { kind: "check"; check: "short" | "cut_off" | "multiple"; message: string }
  | { kind: "reading" }
  | { kind: "read"; read: Read; shortProfile: boolean }
  | { kind: "stop"; message: string };

// Retry quietly only if the first try failed within this long, so the
// whole wait stays reasonable (worst case about 45 s + one more read)
const RETRY_WINDOW_MS = 45_000;

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

// The kitchen table: paste a profile, slide it across, get LuClara's read.
export function ReadTable({
  initialReads,
  hasWhatMatters = false,
  welcome,
}: {
  initialReads: number;
  hasWhatMatters?: boolean;
  /** Her greeting. Shown only until the first read of the visit, so it never sits above a finished read. */
  welcome?: ReactNode;
}) {
  const [reads, setReads] = useState(initialReads);
  const [hadRead, setHadRead] = useState(false);
  const [text, setText] = useState("");
  const [details, setDetails] = useState<ProfileDetails>({});
  const [stage, setStage] = useState<Stage>({ kind: "paste" });
  const voice = useVoice();
  const [thinkingText, setThinkingText] = useState("");
  const thinkRun = useRef(0);
  // Ends her thinking-out-loud: any line still waiting its turn is dropped
  const stopThinking = () => {
    thinkRun.current++;
  };

  // Her first lines are fetched ahead so they play the moment she starts
  useEffect(() => {
    [CLIPS.slideAcross, ...CLIPS.reading].forEach((src) => fetch(src).catch(() => {}));
  }, []);
  const [error, setError] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);

  // The paste box grows to show everything pasted (UI Guidelines ADR)
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 200)}px`;
  }, [text, stage.kind]);

  useEffect(() => {
    if (stage.kind === "read" || stage.kind === "check")
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [stage.kind]);

  async function send(confirmed: boolean) {
    setError("");
    // She thinks out loud while she reads; the line on screen matches
    const line = Math.floor(Math.random() * LOADING_LINES.length);
    // She talks while she reads, one line at a time, and the words beside her
    // face always match what she's saying. Each line waits for the one before
    // it to finish, so nothing stacks up or gets cut off.
    stopThinking();
    const run = thinkRun.current;
    const alive = () => thinkRun.current === run;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const say = async (src: string, words: string, minMs: number) => {
      if (!alive()) return;
      setThinkingText(words);
      const started = Date.now();
      if (await voice.play(src)) await voice.whenDone();
      const left = minMs - (Date.now() - started);
      if (left > 0) await wait(left);
    };
    const second = (line + 2) % LOADING_LINES.length;
    void (async () => {
      if (!confirmed) {
        await say(CLIPS.slideAcross, SLIDE_ACROSS_LINE, 3_500);
        await wait(800);
      }
      await say(CLIPS.reading[line], LOADING_LINES[line], 3_000);
      await wait(7_000);
      await say(CLIPS.reading[second], LOADING_LINES[second], 0);
    })();
    setStage({ kind: "reading" });
    const started = Date.now();
    const ask = async (again: boolean) => {
      const res = await fetch("/api/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // A second try has already passed the paste checks
        body: JSON.stringify({ text, details, confirmed: confirmed || again, again }),
      });
      return { server: res.status >= 500, data: (await res.json()) as ReadResponse };
    };
    try {
      let reply: Awaited<ReturnType<typeof ask>>;
      try {
        reply = await ask(false);
      } catch {
        reply = { server: true, data: { status: "error", message: SIDEWAYS } as ReadResponse };
      }
      // A hiccup on our end: if it came early enough, she quietly tries once
      // more while the reading face keeps going, instead of handing it back.
      // The failed try never used a read.
      if (reply.server && Date.now() - started < RETRY_WINDOW_MS) {
        await new Promise((r) => setTimeout(r, 1_500));
        reply = await ask(true);
      }
      const data = reply.data;
      stopThinking();
      switch (data.status) {
        case "ok":
          setReads(data.readsRemaining);
          setHadRead(true);
          setStage({ kind: "read", read: data.read, shortProfile: !!data.shortProfile });
          voice.play(overallFeelClip(data.read.overallFeel, details.from));
          return;
        case "check":
          setStage({ kind: "check", check: data.check, message: data.message });
          voice.play(
            data.check === "short" ? CLIPS.checkShort : data.check === "cut_off" ? CLIPS.checkCutOff : CLIPS.checkMultiple,
          );
          return;
        case "no_reads":
          setReads(0);
          setStage({ kind: "stop", message: data.message });
          return;
        default:
          setError(data.message || SIDEWAYS);
          setStage({ kind: "paste" });
          if (!data.message || data.message === SIDEWAYS) voice.play(CLIPS.sideways);
      }
    } catch {
      stopThinking();
      setError(SIDEWAYS);
      setStage({ kind: "paste" });
      voice.play(CLIPS.sideways);
    }
  }

  function startOver(keepText: boolean) {
    if (!keepText) {
      setText("");
      setDetails({});
    }
    setError("");
    setStage({ kind: "paste" });
    setTimeout(() => boxRef.current?.focus(), 50);
  }

  return (
    <div ref={topRef} className={styles.anchor}>
      {/* Her face stays at the top of every screen; only the words change */}
      {stage.kind === "read" ? (
        <FaceRow heading={READ_HEADING} />
      ) : stage.kind === "reading" ? (
        <FaceRow heading={thinkingText} leaning />
      ) : stage.kind === "stop" ? (
        <FaceRow />
      ) : hadRead ? (
        <FaceRow heading={AGAIN_HEADING} />
      ) : (
        welcome
      )}
      <div className={styles.soundRow}>
        <SoundToggle />
      </div>

      {stage.kind === "read" && <ReadView
          read={stage.read}
          feelClip={overallFeelClip(stage.read.overallFeel, details.from)}
          shortProfile={stage.shortProfile}
          onNew={() => startOver(false)}
          canReadAgain={reads > 0}
          invite={!hasWhatMatters}
          reads={reads}
          showHeading={false}
          from={details.from}
        />}

      {stage.kind === "reading" && (
        <p className={`${forms.hint} ${styles.readingHint}`} role="status">
          This usually takes 15 to 30 seconds.
        </p>
      )}

      {stage.kind === "check" && (
        <div className={styles.check} role="alert">
          <p className={styles.checkText}>{stage.message}</p>
          <div className={styles.checkButtons}>
            <button type="button" className={forms.button} onClick={() => send(true)}>
              <span className={forms.buttonWarm}>{stage.check === "multiple" ? CHECK_ANYWAY : CHECK_YES}</span>
            </button>
            <button type="button" className={styles.bigSecondary} onClick={() => startOver(true)}>
              {CHECK_AGAIN}
            </button>
          </div>
        </div>
      )}

      {stage.kind === "stop" && (
        <div className={forms.notice} role="status">{stage.message}</div>
      )}

      {stage.kind === "paste" && (
        <form
          className={forms.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) send(false);
          }}
        >
          {error && <p className={forms.error} role="alert">{error}</p>}

          <section className={styles.steps} aria-label={HOW_IT_WORKS.heading}>
            <h2 className={styles.stepsHeading}>{HOW_IT_WORKS.heading}</h2>
            <ol className={styles.stepsList}>
              {HOW_IT_WORKS.steps.map((step, i) => (
                <li key={step} className={styles.stepItem}>
                  <span className={styles.stepNumber} aria-hidden="true">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className={styles.cheer}>{HOW_IT_WORKS.cheer}</p>
          </section>

          <aside className={styles.howTo} aria-label={WHAT_TO_COPY.heading}>
            <p className={styles.howToHeading}>{WHAT_TO_COPY.heading}</p>
            <ul className={styles.howToList}>
              {WHAT_TO_COPY.include.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className={forms.hint}>{WHAT_TO_COPY.skip}</p>
            <p className={forms.hint}>{WHAT_TO_COPY.noBio}</p>
            <TouchHowTo />
          </aside>

          <label className={forms.label}>
            <span className={styles.boxWarm}>{LABELS.pasteBox.warm}</span>
            <span className={forms.hint}>{LABELS.pasteBox.plain}</span>
            <textarea
              ref={boxRef}
              className={`${forms.input} ${styles.pasteBox}`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste their description, prompts and interests here."
              required
            />
            <span className={forms.hint}>
              {words(text)} {words(text) === 1 ? "word" : "words"}
            </span>
          </label>

          <ScreenshotPicker onText={(t) => setText((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${t}` : t))} />

          <Details details={details} onChange={setDetails} />

          <WarmButton warm={LABELS.getRead.warm} plain={LABELS.getRead.plain} />
          <p className={forms.hint}>
            What you paste is read once and then thrown away. I don&rsquo;t keep it.
          </p>
        </form>
      )}
      {stage.kind !== "read" && <ReadsLeft reads={reads} />}
    </div>
  );
}

// ---------------------------------------------------------------------
// On a tablet or phone: copying by touch takes getting used to (Jim's
// Samsung tablet test). Folded away so it never crowds the paste box.
// ---------------------------------------------------------------------
function TouchHowTo() {
  return (
    <details className={styles.touch}>
      <summary className={styles.touchSummary}>{TOUCH_HOW_TO.summary}</summary>
      <ol className={styles.touchSteps}>
        {TOUCH_HOW_TO.steps.map((step, i) => (
          <li key={step.title} className={styles.touchStep}>
            <TouchIcon n={i} />
            <span>
              <strong>{step.title}</strong> {step.text}
            </span>
          </li>
        ))}
      </ol>
      <p className={forms.hint}>{TOUCH_HOW_TO.screenshot}</p>
    </details>
  );
}

// Simple line drawings: a finger pressing, selection handles, a Copy button
function TouchIcon({ n }: { n: number }) {
  const common = {
    width: 40,
    height: 40,
    viewBox: "0 0 40 40",
    fill: "none",
    stroke: "var(--terracotta)",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: styles.touchIcon,
  };
  if (n === 0)
    return (
      <svg {...common}>
        <path d="M8 12h24M8 18h18" />
        <path d="M22 36v-9a2.5 2.5 0 0 1 5 0v4l4 1.2a3 3 0 0 1 2 3.3L32.5 38" />
        <circle cx="24.5" cy="22" r="4" strokeDasharray="2 2" />
      </svg>
    );
  if (n === 1)
    return (
      <svg {...common}>
        <rect x="9" y="13" width="22" height="7" rx="1" fill="rgba(156,79,44,0.15)" />
        <path d="M9 11v11M31 11v11" />
        <circle cx="9" cy="25" r="2.5" />
        <circle cx="31" cy="25" r="2.5" />
        <path d="M5 30h30" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="6" y="10" width="28" height="12" rx="6" />
      <path d="M13 16h14" />
      <path d="M20 26v8M16 30l4 4 4-4" />
    </svg>
  );
}

// ---------------------------------------------------------------------
// The second way in: screenshots. The browser shrinks each picture, the
// server reads only the words, and the text lands in the paste box where
// the user can check it before asking for a read.
// ---------------------------------------------------------------------
const MAX_SHOTS = 4;
const MAX_SIDE = 2000;

async function shrink(file: File): Promise<{ mediaType: "image/jpeg"; data: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read image"))), "image/jpeg", 0.85),
  );
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  return { mediaType: "image/jpeg", data: dataUrl.split(",")[1] ?? "" };
}

// Clipboards and drag-and-drop offer pictures as files, as items, or both
function imageFiles(data: DataTransfer | null): File[] {
  if (!data) return [];
  const fromItems = Array.from(data.items ?? [])
    .filter((it) => it.kind === "file" && it.type.startsWith("image/"))
    .map((it) => it.getAsFile())
    .filter((f): f is File => f !== null);
  if (fromItems.length) return fromItems;
  return Array.from(data.files ?? []).filter((f) => f.type.startsWith("image/"));
}

function ScreenshotPicker({ onText }: { onText: (text: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  // On a computer, a screenshot usually sits on the clipboard: Ctrl+V
  // anywhere on the page reads it. Pasting plain text still works as usual.
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const files = imageFiles(e.clipboardData);
      if (files.length === 0) return;
      e.preventDefault();
      handle(files);
    }
    document.addEventListener("paste", onPaste, true);
    return () => document.removeEventListener("paste", onPaste, true);
  });

  async function handle(fileList: FileList | File[] | null) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    if (busy) return;
    setMessage(null);
    if (files.length > MAX_SHOTS) {
      setMessage({ ok: false, text: SCREENSHOTS.tooMany });
      return;
    }
    setBusy(true);
    try {
      const images = await Promise.all(files.map(shrink));
      const res = await fetch("/api/screenshot-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      });
      const data = (await res.json()) as { status: string; text?: string; message?: string };
      if (data.status === "ok" && data.text) {
        onText(data.text);
        setMessage({ ok: true, text: SCREENSHOTS.done });
      } else {
        setMessage({ ok: false, text: data.message ?? SCREENSHOTS.failed });
      }
    } catch {
      setMessage({ ok: false, text: SCREENSHOTS.failed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`${styles.shots} ${dragging ? styles.shotsDrag : ""}`}
      tabIndex={0}
      aria-label={SCREENSHOTS.zone}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(imageFiles(e.dataTransfer));
      }}
    >
      <span className={styles.shotsZone}>{SCREENSHOTS.zone}</span>
      <button
        type="button"
        className={forms.secondary}
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        {busy ? SCREENSHOTS.working : SCREENSHOTS.button}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
      <span className={forms.hint}>{SCREENSHOTS.hint}</span>
      {message && (
        <p className={message.ok ? forms.notice : forms.error} role="status">
          {message.text}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------
// Optional details (UI Guidelines ADR): visible choices, all optional
// ---------------------------------------------------------------------
function Details({ details, onChange }: { details: ProfileDetails; onChange: (d: ProfileDetails) => void }) {
  const set = (patch: Partial<ProfileDetails>) => onChange({ ...details, ...patch });
  return (
    <fieldset className={styles.details}>
      <legend className={styles.detailsLegend}>A few optional details</legend>
      <p className={forms.hint}>
        Dating sites often show these outside the profile text. Fill in what you see, or skip them all.
      </p>

      <Choices
        label="This profile is from"
        value={details.from}
        options={[["woman", "A woman"], ["man", "A man"], ["unstated", "Prefer not to say"]]}
        onPick={(v) => set({ from: v as ProfileDetails["from"] })}
      />
      <Choices
        label="Marital status"
        value={details.maritalStatus}
        options={[
          ["never_married", "Never married"],
          ["divorced", "Divorced"],
          ["separated", "Separated"],
          ["widowed", "Widowed"],
          ["unstated", "Prefer not to say"],
        ]}
        onPick={(v) => set({ maritalStatus: v as ProfileDetails["maritalStatus"] })}
      />
      <Choices
        label="Has children"
        value={details.hasChildren}
        options={[["yes", "Yes"], ["no", "No"], ["unstated", "Not stated"]]}
        onPick={(v) => set({ hasChildren: v as ProfileDetails["hasChildren"] })}
      />
      <Choices
        label="Looking for"
        value={details.lookingFor}
        options={[
          ["friendship", "Friendship"],
          ["dating", "Dating"],
          ["long_term", "Long-term relationship"],
          ["unstated", "Not stated"],
        ]}
        onPick={(v) => set({ lookingFor: v as ProfileDetails["lookingFor"] })}
      />

      <div className={styles.row}>
        <label className={forms.label}>
          Age
          <input
            className={`${forms.input} ${styles.age}`}
            type="number"
            inputMode="numeric"
            min={18}
            max={110}
            value={details.age ?? ""}
            onChange={(e) => set({ age: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
        <label className={`${forms.label} ${styles.grow}`}>
          General area
          <input
            className={forms.input}
            type="text"
            maxLength={60}
            placeholder="e.g. Chicago suburbs"
            value={details.area ?? ""}
            onChange={(e) => set({ area: e.target.value || undefined })}
          />
        </label>
      </div>
    </fieldset>
  );
}

function Choices({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value?: string;
  options: [string, string][];
  onPick: (v: string | undefined) => void;
}) {
  return (
    <div className={styles.choices} role="group" aria-label={label}>
      <span className={styles.choicesLabel}>{label}</span>
      <div className={styles.choiceRow}>
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            className={`${styles.choice} ${value === v ? styles.choiceOn : ""}`}
            // Tapping a chosen option again clears it
            onClick={() => onPick(value === v ? undefined : v)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// While LuClara reads: rotating lines (Kitchen Table criterion)
// ---------------------------------------------------------------------
// Her face and words at the top of the screen
function FaceRow({ heading, leaning = false }: { heading?: ReactNode; leaning?: boolean }) {
  return (
    <div className={forms.welcome}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/luclara-face-256.png"
        alt="LuClara"
        width={150}
        height={150}
        className={`${forms.welcomeFace} ${leaning ? styles.leaning : ""}`}
      />
      {heading && <h1 className={forms.heading}>{heading}</h1>}
    </div>
  );
}

// ---------------------------------------------------------------------
// Here's My Read (Results Structure ADR), top to bottom
// ---------------------------------------------------------------------
export function ReadView({
  read,
  feelClip,
  shortProfile,
  onNew,
  canReadAgain,
  invite,
  reads,
  showHeading = true,
  from,
  footer,
}: {
  read: Read;
  feelClip: string;
  shortProfile: boolean;
  onNew: () => void;
  canReadAgain: boolean;
  invite: boolean;
  reads: number;
  /** The kitchen table shows the heading beside her face instead */
  showHeading?: boolean;
  /** Who wrote the profile, for "How she / he / they line up with you" */
  from?: ProfileDetails["from"];
  /** The landing-page demo replaces the reads count and "Got another one?" with its own ending */
  footer?: ReactNode;
}) {
  const linesUpLabel = { lines_up: "Lines up", worth_asking: "Not mentioned, worth asking", different: "Different" };
  return (
    <article className={styles.read}>
      {showHeading && <h2 className={styles.readHeading}>{READ_HEADING}</h2>}
      <p className={styles.first}>{read.firstImpression}</p>

      <div className={styles.feel}>
        <p>
          My overall feel: <strong>{read.overallFeel}.</strong> {GUT_QUESTION}
        </p>
        <div className={styles.hearRow}>
          <HearButton src={feelClip} />
        </div>
      </div>

      {read.linesUp.length > 0 && (
        <Section
          label={{ ...LABELS.linesUp, warm: linesUpHeading(from) }}
          tone="plain"
          action={<Link href="/what-matters" className={styles.headerLink}>{WHAT_MATTERS.change}</Link>}
        >
          {read.linesUp.map((x, i) => (
            <li key={i} className={styles.iconItem}>
              <LinesUpIcon kind={x.kind} />
              <span>
                <strong>{linesUpLabel[x.kind]}:</strong> {x.text}
              </span>
            </li>
          ))}
          {shortProfile && (
            <li className={`${styles.iconItem} ${styles.noteItem}`}>
              <ArrowIcon />
              <span>{WHAT_MATTERS.shortNote}</span>
            </li>
          )}
        </Section>
      )}

      <Section label={LABELS.brightSpots} tone="green">
        {read.brightSpots.map((s, i) => <li key={i}>{s}</li>)}
      </Section>

      {read.pausePoints.length > 0 && (
        <Section label={LABELS.pausePoints} tone="amber">
          {read.pausePoints.map((s, i) => <li key={i}>{s}</li>)}
        </Section>
      )}

      <Section label={LABELS.goSlow} tone="red">
        {read.goSlowSignals.length > 0
          ? read.goSlowSignals.map((s, i) => <li key={i}>{s}</li>)
          : <li className={styles.reassure}>{NO_GO_SLOW}</li>}
      </Section>

      <Section label={LABELS.cues} tone="plain">
        {read.cues.map((s, i) => <li key={i}>{s}</li>)}
      </Section>

      {read.bigSisTip && (
        <aside className={styles.tip}>
          <strong>Big Sis Tip:</strong> {read.bigSisTip}
        </aside>
      )}

      {read.yourMove && (
        <section className={styles.yourMove}>
          <h3 className={styles.sectionHeading}>{LABELS.yourMove.warm}</h3>
          <div className={styles.sectionSub}>
            <span className={styles.sectionPlain}>{LABELS.yourMove.plain}</span>
          </div>
          <p>{capitalize(read.yourMove.replace(/^your move:\s*/i, ""))}</p>
        </section>
      )}

      <p className={styles.signOff}>{SIGN_OFF}</p>
      <div className={styles.hearRow}>
        <HearButton src={CLIPS.signOff} />
      </div>
      {/* Value first, then the invitation: offered after a read, never before the first one */}
      {invite && (
        <p className={forms.hint}>
          {WHAT_MATTERS.invite} <Link href="/what-matters">{WHAT_MATTERS.inviteLink}</Link>
        </p>
      )}

      {footer ?? <ReadsLeft reads={reads} />}

      {!footer && <div className={styles.readFooter}>
        {canReadAgain && <button type="button" className={forms.button} onClick={onNew}>
          <span className={forms.buttonWarm}>{LABELS.newRead.warm}</span>
          <span className={forms.buttonPlain}>({LABELS.newRead.plain})</span>
        </button>}
        {!canReadAgain && <p className={forms.notice}>{NO_READS}</p>}
        <p className={styles.small}>{AI_DISCLOSURE}</p>
      </div>}
    </article>
  );
}

// A check for what lines up, a question mark for what's worth asking (a
// topic for hello, never a miss), a neutral arrow for what's different.
// Never an X. The word label stays beside each icon.
function LinesUpIcon({ kind }: { kind: Read["linesUp"][number]["kind"] }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: styles.icon,
  };
  if (kind === "lines_up")
    return (
      <svg {...common} stroke="#4f8a3c">
        <path d="M4 12.5l5 5L20 6.5" />
      </svg>
    );
  if (kind === "worth_asking")
    return (
      <svg {...common} stroke="var(--terracotta)">
        <path d="M9 9a3 3 0 1 1 4.2 2.75c-.8.35-1.2 1-1.2 1.85V15" />
        <path d="M12 19h.01" />
      </svg>
    );
  return (
    <svg {...common} stroke="var(--coffee-soft)">
      <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  );
}

function Section({
  label,
  tone,
  action,
  children,
}: {
  label: { warm: string; plain: string };
  tone: "green" | "amber" | "red" | "plain";
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={`${styles.section} ${styles[tone]}`}>
      <h3 className={styles.sectionHeading}>{label.warm}</h3>
      <div className={styles.sectionSub}>
        <span className={styles.sectionPlain}>{label.plain}</span>
        {action}
      </div>
      <ul className={styles.list}>{children}</ul>
    </section>
  );
}

function ReadsLeft({ reads }: { reads: number }) {
  return (
    <div className={forms.stat}>
      <span className={forms.statNumber}>{reads}</span>
      <span>{reads === 1 ? "read" : "reads"} waiting for you</span>
    </div>
  );
}

const capitalize = (t: string) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);

function ArrowIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--coffee-soft)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={styles.icon}>
      <path d="M5 12h13M13 7l5 5-5 5" />
    </svg>
  );
}
