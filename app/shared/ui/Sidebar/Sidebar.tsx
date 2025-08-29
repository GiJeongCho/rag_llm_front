import styles from "./Sidebar.module.scss";
import classNames from "classnames/bind";
import { useState } from "react";
import SidebarHeader from "./components/SidebarHeader/SidebarHeader";
import UserSidebar from "./components/UserSidebar/UserSidebar";
import AdminSidebar from "./components/AdminSidebar/AdminSidebar";
// import useAuthQuery from "~/shared/hooks/useAuthQuery"; // 나중에 추가

const cx = classNames.bind(styles);

type SidebarProps = {
  isOpen?: boolean;
  onToggle?: () => void;
}

const Sidebar = ({ isOpen = true, onToggle }: SidebarProps) => {
  // TODO: 나중에 실제 권한 확인 로직 추가
  // const { data: authData, isLoading } = useAuthQuery();
  const [isAdmin, setIsAdmin] = useState(false); // 임시로 false 설정 (나중에 실제 권한으로 변경)
  return (
    <aside className={cx({ sidebar: true, sidebar_closed: !isOpen })}>
      <SidebarHeader isOpen={isOpen} onToggle={onToggle || (() => {})} />
      {isAdmin ? (
        <AdminSidebar isOpen={isOpen} />
      ) : (
        <UserSidebar isOpen={isOpen} />
      )} 
      {/* 임시 토글 버튼 */}
      <button 
        className={cx('temp_toggle_btn', { collapsed: !isOpen },)}
        onClick={() => setIsAdmin(!isAdmin)}
        style={{
          position: 'absolute',
          bottom: '0.5rem',
          left: '12rem',
          width: '4rem',
          borderRadius: '0.5rem',
        }}
      >
        {isOpen && <span>{isAdmin ? 'USER' : 'ADMIN'}</span>}
      </button>
    </aside>
  );
};

export default Sidebar;