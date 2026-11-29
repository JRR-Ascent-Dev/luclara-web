"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { WarmButton } from "@/components/WarmButton";
import styles from "../forms.module.css";

const MIN_PASSWORD = 8;

export default function SignUpPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    if (password.length < MIN_PASSWORD) {
      setError(`Make your password at least ${MIN_PASSWORD} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("Those two passwords don't match. Try typing them again.");
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/table` },
    });
    setBusy(false);

    if (error) {
      setError(friendly(error.message));
      return;
    }
    setSentTo(email);
  }

  return (
    <main className={styles.main}>
      <section className={styles.card}>
        <Link href="/" className={styles.brand}>LuClara</Link>

        {sentTo ? (
          <>
            <h1 className={styles.heading}>Check your email.</h1>
            <p className={styles.notice}>
              I sent a note to <strong>{sentTo}</strong>. Click the link inside to confirm it&rsquo;s
              you, and I&rsquo;ll have a chair waiting. If it isn&rsquo;t there in a few minutes,
              peek in your spam folder.
            </p>
          </>
        ) : (
          <>
            <h1 className={styles.heading}>Pull up a chair.</h1>
            <p className={styles.sub}>Create your account. Your first reads are on the house.</p>

            <form className={styles.form} onSubmit={onSubmit}>
              <label className={styles.label}>
                Email
                <input className={styles.input} name="email" type="email" autoComplete="email" required />
              </label>
              <label className={styles.label}>
                Password
                <input className={styles.input} name="password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD} required />
                <span className={styles.hint}>At least {MIN_PASSWORD} characters</span>
              </label>
              <label className={styles.label}>
                Type the password again
                <input className={styles.input} name="confirm" type="password" autoComplete="new-password" minLength={MIN_PASSWORD} required />
              </label>

              {error && <p className={styles.error} role="alert">{error}</p>}

              <WarmButton warm="Come on in" plain="Create my account" busy={busy} busyText="Setting your place…" />
            </form>

            <div className={styles.links}>
              <span>Already have an account? <Link href="/login">Sign in</Link></span>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("password")) return "That password won't work. Try a longer one with a mix of letters and numbers.";
  if (m.includes("rate") || m.includes("too many")) return "Too many tries just now. Give it a few minutes and try again.";
  if (m.includes("email")) return "That email address doesn't look right. Check it and try again.";
  return "Something went sideways on my end. Give it a minute and try again. It's not you.";
}
