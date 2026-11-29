"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { WarmButton } from "@/components/WarmButton";
import styles from "../forms.module.css";

export default function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);

    if (error && /rate|too many/i.test(error.message)) {
      setError("Too many tries just now. Give it a few minutes and try again.");
      return;
    }
    // Same message whether or not the account exists, so nobody can fish for emails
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
              If <strong>{sentTo}</strong> has an account with me, a reset link is on its way.
              Click it and you can choose a new password. Check the spam folder if it&rsquo;s shy.
            </p>
            <div className={styles.links}>
              <Link href="/login">Back to sign in</Link>
            </div>
          </>
        ) : (
          <>
            <h1 className={styles.heading}>Happens to the best of us.</h1>
            <p className={styles.sub}>Tell me your email and I&rsquo;ll send a link to set a new password.</p>

            <form className={styles.form} onSubmit={onSubmit}>
              <label className={styles.label}>
                Email
                <input className={styles.input} name="email" type="email" autoComplete="email" required />
              </label>

              {error && <p className={styles.error} role="alert">{error}</p>}

              <WarmButton warm="Send me the link" plain="Email a password reset" busy={busy} />
            </form>

            <div className={styles.links}>
              <Link href="/login">Never mind, I remember it</Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
