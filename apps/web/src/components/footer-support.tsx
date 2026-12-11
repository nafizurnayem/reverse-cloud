"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./footer-support.module.css";

const email = "support@reversecloud.dev";

export function FooterSupport() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return <div className={styles.wrapper}>
    <span className={styles.label}>Support email</span>
    <button className={`${styles.button} ${copied ? styles.copied : ""}`} type="button" onClick={copyEmail} aria-label={`Copy ${email}`}>
      <span className={styles.text}>{email}</span>
      <span className={styles.icon} aria-hidden="true">{copied ? <Check size={15} strokeWidth={2.5} /> : <Copy size={15} strokeWidth={2} />}</span>
    </button>
    <span className={styles.hint} role="status">{copied ? "Address copied" : "Click to copy"}</span>
  </div>;
}
