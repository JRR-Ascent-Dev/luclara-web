"use client";

// The landing-page demo (Milestone 4b): a made-up profile, the same "Slide it
// across the table" moment as the real thing, and her read of it with her
// voice. The read is written ahead (lib/luclara/sample.ts), so a visitor costs
// nothing and needs no account.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ReadView } from "@/components/ReadTable";
import { SoundToggle, useVoice, VoiceProvider } from "@/components/Voice";
import { CLIPS, overallFeelClip } from "@/lib/luclara/clips";
import { LOADING_LINES, SLIDE_ACROSS_LINE } from "@/lib/luclara/voice";
import { SAMPLE_PROFILE, SAMPLE_READ } from "@/lib/luclara/sample";
import forms from "@/app/forms.module.css";
import table from "@/components/ReadTable.module.css";
import styles from "@/app/landing.module.css";

export function Demo() {
  return (
    <VoiceProvider>
      <DemoInner />
    </VoiceProvider>
  );
}

type Stage = "profile" | "reading" | "read";

function DemoInner() {
  const voice = useVoice();
  const [stage, setStage] = useState<Stage>("profile");
  const [line, setLine] = useState(SLIDE_ACROSS_LINE);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  function slide() {
    setStage("reading");
    setLine(SLIDE_ACROSS_LINE);
    voice.play(CLIPS.slideAcross);
    later(4_000, () => {
      setLine(LOADING_LINES[0]);
      voice.play(CLIPS.reading[0]);
    });
    later(7_500, () => {
      setStage("read");
      voice.play(overallFeelClip(SAMPLE_READ.overallFeel, SAMPLE_PROFILE.from));
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function again() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    voice.stop();
    setStage("profile");
  }

  return (
    <div ref={top} className={styles.demo}>
      <div className={table.soundRow}>
        <SoundToggle />
      </div>

      {stage === "profile" && (
        <>
          <div className={styles.sampleCard}>
            <div className={styles.sampleHead}>
              <span className={styles.avatar} aria-hidden="true">D</span>
              <span>
                <strong>{SAMPLE_PROFILE.name}</strong>
                <span className={styles.sampleWhere}>{SAMPLE_PROFILE.where}</span>
              </span>
            </div>
            {SAMPLE_PROFILE.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className={styles.sampleNote}>A made-up profile, for this demo.</p>
          </div>
          <button type="button" className={forms.button} onClick={slide}>
            <span className={forms.buttonWarm}>Slide it across the table</span>
            <span className={forms.buttonPlain}>(see her read it)</span>
          </button>
        </>
      )}

      {stage === "reading" && (
        <div className={forms.welcome} aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/luclara-face-256.png"
            alt="LuClara"
            width={150}
            height={150}
            className={`${forms.welcomeFace} ${table.leaning}`}
          />
          <p className={forms.heading}>{line}</p>
        </div>
      )}

      {stage === "read" && (
        <ReadView
          read={SAMPLE_READ}
          feelClip={overallFeelClip(SAMPLE_READ.overallFeel, SAMPLE_PROFILE.from)}
          shortProfile={false}
          onNew={again}
          canReadAgain
          invite={false}
          reads={0}
          from={SAMPLE_PROFILE.from}
          footer={
            <div className={styles.demoEnd}>
              <p className={styles.demoEndLine}>
                That&rsquo;s what she does with three lines. Imagine what she&rsquo;ll see in the ones
                you&rsquo;ve been scrolling past.
              </p>
              <Link href="/signup" className={styles.cta}>
                <span className={styles.ctaSmall}>Click here to</span>
                <span>Get my three free</span>
              </Link>
              <button type="button" className={forms.secondary} onClick={again}>
                Watch it again
              </button>
            </div>
          }
        />
      )}
    </div>
  );
}
