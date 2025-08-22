// app/shared/ui/Layout.tsx
import { useState } from "react";
import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import styles from "./Layout.module.scss"

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`${styles.layout} ${open ? styles["layout--sidebar-open"] : styles["layout--sidebar-closed"]}`}>
      <Sidebar isOpen={open} onToggle={() => setOpen(!open)} />
      <main className={styles.layout__main}>
        <div className={styles.layout__wrap}>{children}</div>
      </main>
    </div>
  );
}