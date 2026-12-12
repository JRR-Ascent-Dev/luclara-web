"use client";

// Her voice in the app: one audio player for the whole page, a Sound
// On/Off switch remembered on this device, and a small "Hear her" button
// wherever a clip might not autoplay. Browsers only allow sound after the
// person has tapped something, so the first clip on a page may wait for
// that; everything after a tap plays on its own. Reads work fully with
// sound off.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SOUND } from "@/lib/luclara/voice";
import styles from "./Voice.module.css";

type VoiceApi = {
  enabled: boolean;
  setEnabled: (on: boolean) => void;
  /** Plays a clip. Resolves false if the browser blocked it or sound is off. */
  play: (src: string) => Promise<boolean>;
  /** Resolves when the clip now playing ends or is stopped (at once if none is). */
  whenDone: () => Promise<void>;
  stop: () => void;
};

const VoiceContext = createContext<VoiceApi | null>(null);
const KEY = "luclara.sound";

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [enabled, setEnabledState] = useState(true);
  const enabledRef = useRef(true);

  // Remembered choice (device storage can be unavailable: default to on)
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "off") {
        enabledRef.current = false;
        setEnabledState(false);
      }
    } catch {}
  }, []);

  const stop = useCallback(() => {
    const a = audio.current;
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
  }, []);

  const setEnabled = useCallback(
    (on: boolean) => {
      enabledRef.current = on;
      setEnabledState(on);
      if (!on) stop();
      try {
        localStorage.setItem(KEY, on ? "on" : "off");
      } catch {}
    },
    [stop],
  );

  const play = useCallback(
    async (src: string) => {
      if (!enabledRef.current) return false;
      if (!audio.current) audio.current = new Audio();
      const a = audio.current;
      a.pause();
      a.src = src;
      try {
        await a.play();
        return true;
      } catch {
        return false; // blocked until the person taps something
      }
    },
    [],
  );

  const whenDone = useCallback(
    () =>
      new Promise<void>((resolve) => {
        const a = audio.current;
        if (!a || a.paused || a.ended) return resolve();
        const done = () => {
          a.removeEventListener("ended", done);
          a.removeEventListener("pause", done);
          resolve();
        };
        a.addEventListener("ended", done);
        a.addEventListener("pause", done);
      }),
    [],
  );

  return <VoiceContext.Provider value={{ enabled, setEnabled, play, whenDone, stop }}>{children}</VoiceContext.Provider>;
}

export function useVoice(): VoiceApi {
  const ctx = useContext(VoiceContext);
  // Outside a provider: silent no-ops, so nothing ever breaks over sound
  return ctx ?? { enabled: false, setEnabled: () => {}, play: async () => false, whenDone: async () => {}, stop: () => {} };
}

// "Sound: On" / "Sound: Off": a labeled switch, never an icon-only mystery
export function SoundToggle() {
  const { enabled, setEnabled } = useVoice();
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
    >
      <SpeakerIcon on={enabled} />
      {enabled ? SOUND.on : SOUND.off}
    </button>
  );
}

// A small "Hear her say it" button beside a line she has a clip for
export function HearButton({ src, label = SOUND.hear }: { src: string; label?: string }) {
  const { enabled, play } = useVoice();
  if (!enabled) return null;
  return (
    <button type="button" className={styles.hear} onClick={() => play(src)}>
      <PlayIcon />
      {label}
    </button>
  );
}

// Plays a clip when the page appears. Browsers hold sound until the person
// first taps or types on the page, so if it's blocked she says it on that
// first touch instead: you touch the table, she says hello.
export function SpokenLine({ src }: { src: string }) {
  const { play } = useVoice();
  const tried = useRef(false);
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    let done = false;
    const onFirstTouch = () => {
      if (done) return;
      done = true;
      cleanup();
      play(src);
    };
    // Bubble phase: a tap on "Sound: Off" has already switched sound off
    const cleanup = () => {
      document.removeEventListener("click", onFirstTouch);
      document.removeEventListener("keydown", onFirstTouch);
    };
    play(src).then((ok) => {
      if (ok) return;
      document.addEventListener("click", onFirstTouch);
      document.addEventListener("keydown", onFirstTouch);
    });
    return cleanup;
  }, [play, src]);
  return null;
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      {on ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 5v14l12-7z" />
    </svg>
  );
}
