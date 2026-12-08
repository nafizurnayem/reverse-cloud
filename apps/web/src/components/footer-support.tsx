/* From Uiverse.io by dexter-st - https://uiverse.io/dexter-st/terrible-mule-36
MIT License, Copyright (c) dexter-st */
"use client";

import { useState } from "react";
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
    <button className={styles.button} type="button" onClick={copyEmail} aria-label={`Copy ${email}`}>
      <span className={styles.frame} aria-hidden="true"><span /><span /><span /><span /></span>
      <span className={styles.textBox}><span className={styles.text}>{email}</span></span>
    </button>
    <span className={styles.hint} role="status">{copied ? "Address copied" : "Click to copy"}</span>
  </div>;
}
