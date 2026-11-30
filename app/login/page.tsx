"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { WarmButton } from "@/components/WarmButton";
import { LinkErrorNotice } from "@/components/LinkErrorNotice";
import styles from "../forms.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setBusy(false);
      setError(friendly(error.message));
      return;
    }
    router.replace("/table");
    router.refresh();
  }

  return (
    <main className={styles.main}>
      <section className={styles.card}>
        <Link href="/" className={styles.brand}>LuClara</Link>
        <h1 className={styles.heading}>Welcome back.</h1>
        <p className={styles.sub}>Sign in and come sit down.</p>
        <LinkErrorNotice />

        <form className={styles.form} onSubmit={onSubmit}>
          <label className={styles.label}>
            Email
            <input className={styles.input} name="email" type="email" autoComplete="email" required />
          </label>
          <label className={styles.label}>
            Password
            <input className={styles.input} name="password" type="password" autoComplete="current-password" required />
          </label>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <WarmButton warm="Sit back down" plain="Sign in" busy={busy} busyText="Pouring your coffee…" />
        </form>

        <div className={styles.links}>
          <Link href="/forgot-password">Forgot your password?</Link>
          <span>New here? <Link href="/signup">Create an account</Link></span>
        </div>
      </section>
    </main>
  );
}

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("not confirmed")) return "You haven't confirmed your email yet. Look for my note in your inbox (or spam folder) and click the link.";
  if (m.includes("invalid")) return "That email and password don't match what I have. Check for typos, or reset your password below.";
  if (m.includes("rate") || m.includes("too many")) return "Too many tries just now. Give it a few minutes and try again.";
  return "Something went sideways on my end. Give it a minute and try again. It's not you.";
}
