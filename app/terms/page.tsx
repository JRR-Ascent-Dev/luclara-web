import Link from "next/link";
import { Brand } from "@/components/Brand";
import styles from "../forms.module.css";

export const metadata = { title: "LuClara | Terms" };

export default function Terms() {
  return (
    <main className={styles.main}>
      <section className={`${styles.card} ${styles.wide}`}>
        <Brand />
        <h1 className={styles.heading}>Terms of use</h1>
        <p className={styles.paragraph}>
          The full terms are being finalized and will be posted here before the paid launch.
        </p>
        <p className={styles.paragraph}>
          In the meantime, the short version: LuClara is an AI. Her reads are her opinion, not fact,
          and you make your own decisions. She can&rsquo;t verify who anyone is or keep anyone safe, so
          always use the safety tools of your dating app, and meet in public.
        </p>
        <p className={styles.hint}>
          <Link href="/">Back to the front door</Link>
        </p>
      </section>
    </main>
  );
}
