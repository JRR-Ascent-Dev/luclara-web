import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <section className={styles.card}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/luclara-face-256.png" alt="LuClara" width={140} height={140} className={styles.face} />
        <h1 className={styles.name}>LuClara</h1>
        <p className={styles.tagline}>Your &ldquo;Big Sis&rdquo; &ndash; seasoned, wise, and always has your back.</p>

        <p className={styles.greeting}>
          Well, hello. Come on in and sit down.
        </p>
        <p className={styles.body}>
          I&rsquo;m still setting the table, but the coffee&rsquo;s almost
          ready. Soon you&rsquo;ll be able to slide a dating profile across to me,
          and I&rsquo;ll tell you what I see.
        </p>

        <div className={styles.actions}>
          <Link href="/signup" className={styles.soon}>Pull up a chair <small>(create an account)</small></Link>
          <Link href="/login" className={styles.signin}>I&rsquo;ve been here before <small>(sign in)</small></Link>
        </div>

        <p className={styles.footer}>
          &copy; 2026 LuClara Technology LLC. All Rights Reserved.
        </p>
      </section>
    </main>
  );
}
