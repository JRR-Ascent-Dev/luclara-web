import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { createClient, type MyStatus } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FIRST_VISIT_GREETING, RETURN_GREETINGS, WHAT_MATTERS } from "@/lib/luclara/voice";
import { CLIPS } from "@/lib/luclara/clips";
import { SpokenLine, VoiceProvider } from "@/components/Voice";
import { ReadTable } from "@/components/ReadTable";
import styles from "../forms.module.css";

export const metadata = { title: "LuClara | At the kitchen table" };

// The kitchen table: signed-in home, where profiles get read.
export default function TablePage() {
  return (
    <main className={styles.main}>
      <section className={`${styles.card} ${styles.wide}`}>
        <Brand />
        <Suspense fallback={<p className={styles.sub}>Pouring the coffee…</p>}>
          <Table />
        </Suspense>
      </section>
    </main>
  );
}

async function Table() {
  // Request-time only: sign-in checks read the clock, which isn't allowed
  // while Next.js prerenders (Cache Components).
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/login");

  const { data, error } = await supabase.rpc("get_my_status");
  const status = (data ?? null) as MyStatus | null;

  if (error || !status) {
    return (
      <p className={styles.error}>
        Something went sideways on my end. Give it a minute and refresh. It&rsquo;s not you.
      </p>
    );
  }

  // Has the user told LuClara what matters to them? Never blocks the page.
  const { data: wm } = await createAdminClient()
    .from("what_matters")
    .select("user_id")
    .eq("user_id", String(claims.claims.sub))
    .maybeSingle();
  const hasWhatMatters = !!wm;

  const firstVisit = !status.has_read_before;
  const reads = status.reads_remaining;
  // The greeting she says matches the one on screen, word for word
  const g = Math.floor(Math.random() * RETURN_GREETINGS.length);
  const greeting = firstVisit ? FIRST_VISIT_GREETING.heading : RETURN_GREETINGS[g];
  const greetingClip = firstVisit ? CLIPS.firstVisit : CLIPS.returnGreetings[g];

  return (
    <VoiceProvider>
      <div className={styles.welcome}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/luclara-face-256.png" alt="LuClara" width={88} height={88} className={styles.welcomeFace} />
        <h1 className={styles.heading}>{greeting}</h1>
      </div>
      <SpokenLine src={greetingClip} />
      {firstVisit &&
        FIRST_VISIT_GREETING.body.map((p) => (
          <p key={p} className={styles.paragraph}>{p}</p>
        ))}

      {/* Nothing extra to fill in before the first read: value first, then the offer */}
      {!firstVisit && (
        <p className={styles.hint}>
          {!hasWhatMatters && <>{WHAT_MATTERS.nudge} </>}
          <Link href="/what-matters">{WHAT_MATTERS.link}</Link>
        </p>
      )}

      <ReadTable initialReads={reads} hasWhatMatters={hasWhatMatters} />

      <div className={styles.footerRow}>
        <span className={styles.hint}>Signed in as {String(claims.claims.email ?? "")}</span>
        <form action="/auth/signout" method="post">
          <button type="submit" className={styles.secondary}>Sign out</button>
        </form>
      </div>
    </VoiceProvider>
  );
}
