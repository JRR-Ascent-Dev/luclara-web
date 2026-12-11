import Link from "next/link";
import styles from "@/app/forms.module.css";
import { MANTRA } from "@/lib/luclara/voice";

// LuClara's name with her face, at the top of every page.
// Face: V8, the beta placeholder (docs/milestone-4.md).
export function Brand({ variant = "default" }: { variant?: "default" | "table" }) {
  // At the kitchen table her big face is already beside the greeting: show
  // her name on the right with her mantra beneath instead.
  if (variant === "table")
    return (
      <Link href="/" className={styles.brandRight}>
        <span className={styles.brandRightName}>LuClara</span>
        <span className={styles.brandRightMantra}>
          <strong className={styles.brandRightSpark}>{MANTRA.lead}</strong> {MANTRA.rest}
        </span>
      </Link>
    );
  return (
    <Link href="/" className={styles.brand}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/luclara-face-96.png" alt="" width={44} height={44} className={styles.brandFace} />
      LuClara
    </Link>
  );
}
