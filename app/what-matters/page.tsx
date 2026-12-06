import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fromRow, type WhatMattersRow } from "@/lib/luclara/what-matters";
import { WHAT_MATTERS } from "@/lib/luclara/voice";
import { WhatMattersForm } from "@/components/WhatMattersForm";
import styles from "../forms.module.css";

export const metadata = { title: "LuClara | What matters to me" };

export default function WhatMattersPage() {
  return (
    <main className={styles.main}>
      <section className={`${styles.card} ${styles.wide}`}>
        <Link href="/" className={styles.brand}>LuClara</Link>
        <Suspense fallback={<p className={styles.sub}>Pouring the coffee…</p>}>
          <Form />
        </Suspense>
      </section>
    </main>
  );
}

async function Form() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub as string | undefined;
  if (!userId) redirect("/login");

  const { data } = await createAdminClient()
    .from("what_matters")
    .select("i_am, looking_for, matters_most, weekends, my_pause_points")
    .eq("user_id", userId)
    .maybeSingle();

  return (
    <>
      <h1 className={styles.heading}>{WHAT_MATTERS.heading}</h1>
      {WHAT_MATTERS.intro.map((p) => (
        <p key={p} className={styles.paragraph}>{p}</p>
      ))}
      <WhatMattersForm initial={fromRow(data as WhatMattersRow | null)} />
    </>
  );
}
