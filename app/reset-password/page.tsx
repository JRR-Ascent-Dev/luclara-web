"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { WarmButton } from "@/components/WarmButton";
import styles from "../forms.module.css";

const MIN_PASSWORD = 8;

// Reached from the emailed reset link (via /auth/callback, which signs the user in)
export default function ResetPasswordPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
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
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);

    if (error) {
      setError(
        /session|jwt|auth/i.test(error.message)
          ? "That reset link has expired. Ask for a fresh one and try again."
          : "That password won't work. Try a longer one with a mix of letters and numbers.",
      );
      return;
    }
    router.replace("/table");
    router.refresh();
  }

  return (
    <main className={styles.main}>
      <section className={styles.card}>
        <Link href="/" className={styles.brand}>LuClara</Link>
        <h1 className={styles.heading}>Choose a new password.</h1>
        <p className={styles.sub}>Something you&rsquo;ll remember, that nobody else would guess.</p>

        <form className={styles.form} onSubmit={onSubmit}>
          <label className={styles.label}>
            New password
            <input className={styles.input} name="password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD} required />
            <span className={styles.hint}>At least {MIN_PASSWORD} characters</span>
          </label>
          <label className={styles.label}>
            Type it again
            <input className={styles.input} name="confirm" type="password" autoComplete="new-password" minLength={MIN_PASSWORD} required />
          </label>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <WarmButton warm="That's the one" plain="Save new password" busy={busy} />
        </form>

        <div className={styles.links}>
          <Link href="/forgot-password">Need a fresh reset link?</Link>
        </div>
      </section>
    </main>
  );
}
