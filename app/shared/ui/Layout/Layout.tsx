// app/shared/ui/Layout.tsx
import { useState } from "react";
import type { ReactNode } from "react";
import Sidebar from "../Sidebar/Sidebar";
import styles from "./Layout.module.scss"
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={cx('layout', { 'sidebar-closed': !open })}>
      <Sidebar isOpen={open} onToggle={() => setOpen(!open)}/>
      <main className={cx('layout__main')}>
        <div className={cx('layout__wrap')}>{children}</div>
      </main>
    </div>
  );
}