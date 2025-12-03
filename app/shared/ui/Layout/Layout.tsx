import { useState } from "react";
import Sidebar from "~/shared/ui/Sidebar/Sidebar";
import styles from "./Layout.module.scss";
import classNames from "classnames/bind";
import { Outlet } from "react-router";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { useSessionCheck } from "~/shared/hooks/useSessionCheck";

const cx = classNames.bind(styles);

//TODO 기존 children을 prop으로 받는 구조 대신 <Outlet/>을 통해 라우팅될 요소를 사용 가능
const Layout = () => {
  const [open, setOpen] = useState(true);
  const { isChecking, isAuthenticated } = useSessionCheck();

  // 세션 체크 중에는 로딩 표시
  if (isChecking) {
    return (
      <div className={cx("layout-loading")}>
        <div>인증 확인 중...</div>
      </div>
    );
  }

  // 인증되지 않은 경우는 useSessionCheck에서 자동으로 리디렉션 처리
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className={cx("layout", { "sidebar-closed": !open })}>
      <Sidebar isOpen={open} onToggle={() => setOpen(!open)} />
      <div className={cx("layout_main_wrap")}>
        <main className={cx("layout_main")}>
          <div className={cx("layout_wrap")}>
            <Outlet />
          </div>
        </main>
      </div>
      <ThemeToggle vertical={!open} />
    </div>
  );
};

export default Layout;
