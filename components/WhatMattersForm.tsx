"use client";

import { useState } from "react";
import Link from "next/link";
import {
  I_AM,
  LOOKING_FOR,
  MATTERS_MOST,
  MATTERS_MOST_MAX,
  MY_PAUSE_POINTS,
  WEEKENDS,
  type WhatMattersSaved,
} from "@/lib/luclara/what-matters";
import { WHAT_MATTERS } from "@/lib/luclara/voice";
import forms from "@/app/forms.module.css";
import styles from "./ReadTable.module.css";

type Options = readonly (readonly [string, string])[];

export function WhatMattersForm({ initial }: { initial: WhatMattersSaved }) {
  const [w, setW] = useState<WhatMattersSaved>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const update = (patch: Partial<WhatMattersSaved>) => {
    setW((prev) => ({ ...prev, ...patch }));
    setMessage(null);
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/what-matters", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(w),
      });
      setMessage(res.ok ? { ok: true, text: WHAT_MATTERS.saved } : { ok: false, text: WHAT_MATTERS.saveFailed });
    } catch {
      setMessage({ ok: false, text: WHAT_MATTERS.saveFailed });
    } finally {
      setBusy(false);
    }
  }

  async function clearAll() {
    setBusy(true);
    try {
      const res = await fetch("/api/what-matters", { method: "DELETE" });
      if (res.ok) {
        setW({ mattersMost: [], myPausePoints: [] });
        setMessage({ ok: true, text: WHAT_MATTERS.cleared });
      } else setMessage({ ok: false, text: WHAT_MATTERS.saveFailed });
    } catch {
      setMessage({ ok: false, text: WHAT_MATTERS.saveFailed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={forms.form} onSubmit={save}>
      <PickOne label={WHAT_MATTERS.iAm} options={I_AM} value={w.iAm} onPick={(v) => update({ iAm: v })} />
      <PickOne
        label={WHAT_MATTERS.lookingFor}
        options={LOOKING_FOR}
        value={w.lookingFor}
        onPick={(v) => update({ lookingFor: v })}
      />
      <PickMany
        label={WHAT_MATTERS.mattersMost}
        options={MATTERS_MOST}
        values={w.mattersMost}
        max={MATTERS_MOST_MAX}
        onChange={(v) => update({ mattersMost: v })}
      />
      <PickOne label={WHAT_MATTERS.weekends} options={WEEKENDS} value={w.weekends} onPick={(v) => update({ weekends: v })} />
      <PickMany
        label={WHAT_MATTERS.pausePoints}
        hint={WHAT_MATTERS.pausePointsHint}
        options={MY_PAUSE_POINTS}
        values={w.myPausePoints}
        onChange={(v) => update({ myPausePoints: v })}
      />

      {message && (
        <p className={message.ok ? forms.notice : forms.error} role="status">
          {message.text}
        </p>
      )}

      <button type="submit" className={forms.button} disabled={busy}>
        <span className={forms.buttonWarm}>{busy ? "One moment…" : WHAT_MATTERS.save.warm}</span>
        <span className={forms.buttonPlain}>({WHAT_MATTERS.save.plain})</span>
      </button>

      <p className={forms.hint}>{WHAT_MATTERS.privacy}</p>

      <div className={forms.footerRow}>
        <Link href="/table" className={forms.secondary}>{WHAT_MATTERS.back}</Link>
        <button type="button" className={forms.secondary} onClick={clearAll} disabled={busy}>
          {WHAT_MATTERS.clear}
        </button>
      </div>
    </form>
  );
}

function PickOne({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: Options;
  value?: string;
  onPick: (v: string | undefined) => void;
}) {
  return (
    <div className={styles.choices} role="group" aria-label={label}>
      <span className={styles.choicesLabel}>{label}</span>
      <div className={styles.choiceRow}>
        {options.map(([code, text]) => (
          <button
            key={code}
            type="button"
            aria-pressed={value === code}
            className={`${styles.choice} ${value === code ? styles.choiceOn : ""}`}
            // Tapping a chosen option again clears it
            onClick={() => onPick(value === code ? undefined : code)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function PickMany({
  label,
  hint,
  options,
  values,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  options: Options;
  values: string[];
  max?: number;
  onChange: (v: string[]) => void;
}) {
  const full = max !== undefined && values.length >= max;
  return (
    <div className={styles.choices} role="group" aria-label={label}>
      <span className={styles.choicesLabel}>{label}</span>
      {hint && <span className={forms.hint}>{hint}</span>}
      <div className={styles.choiceRow}>
        {options.map(([code, text]) => {
          const on = values.includes(code);
          return (
            <button
              key={code}
              type="button"
              aria-pressed={on}
              disabled={!on && full}
              className={`${styles.choice} ${on ? styles.choiceOn : ""}`}
              onClick={() => onChange(on ? values.filter((c) => c !== code) : [...values, code])}
            >
              {text}
            </button>
          );
        })}
      </div>
      {full && <span className={forms.hint}>That&rsquo;s five. Tap one to swap it out.</span>}
    </div>
  );
}
