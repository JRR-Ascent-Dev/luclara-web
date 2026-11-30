"use client";

import { useEffect, useState } from "react";
import styles from "@/app/forms.module.css";

// Shows a friendly note when someone arrives from an email link that didn't work
export function LinkErrorNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(new URLSearchParams(window.location.search).get("error") === "link");
  }, []);

  if (!show) return null;
  return (
    <p className={styles.error} role="alert" style={{ marginBottom: "1.25rem" }}>
      That email link has expired or was already used. No harm done. Sign in below, or use
      &ldquo;Forgot your password?&rdquo; to get a fresh one.
    </p>
  );
}
