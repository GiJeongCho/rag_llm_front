import styles from "./AdminSidebar.module.scss";
import classNames from "classnames/bind";
import { Link } from "react-router";

const cx = classNames.bind(styles);

const AdminMenuItems = [
  { name: "대시보드", path: "/admin/dashboard", icon: "/main-admin.svg" },
  { name: "사용자 관리", path: "/admin/users", icon: "/nav-admin.svg" },
  { name: "문서 관리", path: "/admin/documents", icon: "/nav-docgen.svg" },
  { name: "시스템 설정", path: "/admin/settings", icon: "/workspace-setting.svg" },
];

type AdminSidebarProps = {
  isOpen: boolean;
};

const AdminSidebar = ({ isOpen }: AdminSidebarProps) => {
  return (
    <>
      <nav className={cx('admin_nav')}>
        <div>
          {AdminMenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cx('admin_item')}
              title={item.name}
            >
              <img src={item.icon} alt="" />
              <span className={cx('admin_label_wrap', { collapsed: !isOpen })}>
                <span className={cx('admin_label')}>{item.name}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
};

export default AdminSidebar;