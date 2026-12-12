import Link from "next/link";
import { Brand } from "@/components/Brand";
import styles from "../forms.module.css";

export const metadata = { title: "LuClara | Privacy" };

// Plain-language summary of what the code actually does. The full policy
// comes after attorney review, before the paid launch.
export default function Privacy() {
  return (
    <main className={styles.main}>
      <section className={`${styles.card} ${styles.wide}`}>
        <Brand />
        <h1 className={styles.heading}>Privacy, in plain words</h1>
        <p className={styles.paragraph}>
          <strong>The profiles you paste:</strong> LuClara reads each one once to give you her read,
          then throws it away. They&rsquo;re never stored or logged. Screenshots are the same: the words
          are read off them, then the pictures are discarded.
        </p>
        <p className={styles.paragraph}>
          <strong>What we keep:</strong> your email address and sign-in, how many reads you have left,
          and &ldquo;What matters to me&rdquo; if you choose to tell her. We keep simple counts of how
          the service is running, with no profile text in them.
        </p>
        <p className={styles.paragraph}>
          <strong>What we never do:</strong> sell your information, or show the profiles you look at
          to anyone.
        </p>
        <p className={styles.paragraph}>
          LuClara is an AI. Her reads are produced by an AI service that processes the text to answer
          and doesn&rsquo;t use it to train AI.
        </p>
        <p className={styles.hint}>
          This is a plain-language summary. The full privacy policy is being finalized and will be
          posted here before the paid launch. <Link href="/">Back to the front door</Link>
        </p>
      </section>
    </main>
  );
}
