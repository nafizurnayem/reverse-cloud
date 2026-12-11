import type { ReactNode } from "react";
import styles from "./portal-motion.module.css";

export function PortalMotion({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <div className={styles.frame}>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
