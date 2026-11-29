import styles from "@/app/forms.module.css";

// Design rule 4: LuClara's phrasing, with the plain meaning underneath
export function WarmButton({
  warm,
  plain,
  busy,
  busyText,
}: {
  warm: string;
  plain: string;
  busy?: boolean;
  busyText?: string;
}) {
  return (
    <button type="submit" className={styles.button} disabled={busy}>
      <span className={styles.buttonWarm}>{busy ? busyText ?? "One moment…" : warm}</span>
      <span className={styles.buttonPlain}>({plain})</span>
    </button>
  );
}
