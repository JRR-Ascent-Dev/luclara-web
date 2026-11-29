import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient, type MyStatus } from "@/lib/supabase/server";
import { FIRST_VISIT_GREETING, RETURN_GREETINGS, pick } from "@/lib/luclara/voice";
import styles from "../forms.module.css";

export const metadata = { title: "LuClara | At the kitchen table" };

// The kitchen table: signed-in home. Milestone 3 adds the paste-and-read here.
export default function TablePage() {
  return (
    <main className={styles.main}>
      <section className={`${styles.card} ${styles.wide}`}>
        <Link href="/" className={styles.brand}>LuClara</Link>
        <Suspense fallback={<p className={styles.sub}>Pouring the coffee…</p>}>
          <Table />
        </Suspense>
      </section>
    </main>
  );
}

async function Table() {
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

  const firstVisit = !status.has_read_before;
  const reads = status.reads_remaining;

  return (
    <>
      {firstVisit ? (
        <>
          <h1 className={styles.heading}>{FIRST_VISIT_GREETING.heading}</h1>
          {FIRST_VISIT_GREETING.body.map((p) => (
            <p key={p} className={styles.paragraph}>{p}</p>
          ))}
        </>
      ) : (
        <h1 className={styles.heading}>{pick(RETURN_GREETINGS)}</h1>
      )}

      <div className={styles.stat}>
        <span className={styles.statNumber}>{reads}</span>
        <span>{reads === 1 ? "read" : "reads"} waiting for you</span>
      </div>

      <div className={styles.placeholder}>
        This is where you&rsquo;ll slide a profile across the table.
        <br />
        <small>(Coming in the next milestone)</small>
      </div>

      <div className={styles.footerRow}>
        <span className={styles.hint}>Signed in as {String(claims.claims.email ?? "")}</span>
        <form action="/auth/signout" method="post">
          <button type="submit" className={styles.secondary}>Sign out</button>
        </form>
      </div>
    </>
  );
}
