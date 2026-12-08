import Link from "next/link";
import styles from "@/app/forms.module.css";

// LuClara's name with her face, at the top of every page.
// Face: V8, the beta placeholder (docs/milestone-4.md).
export function Brand() {
  return (
    <Link href="/" className={styles.brand}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/luclara-face-96.png" alt="" width={44} height={44} className={styles.brandFace} />
      LuClara
    </Link>
  );
}
