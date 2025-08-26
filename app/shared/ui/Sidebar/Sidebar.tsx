// app/shared/ui/Sidebar.tsx
import { Link } from "react-router";
import styles from "./Sidebar.module.scss";
import classNames from "classnames/bind";
import { useWorkspacesQAQuery } from "~/shared/hooks/useWorkspacesQuery";
import WorkspacesContent from "./SidebarContents/WorkspacesContent";
const cx = classNames.bind(styles);

const MenuItems = [
  { name: "텍스트 요약", path: "/text-summary", icon: "/nav-summary.svg" },
  { name: "문서 생성", path: "/document-search", icon: "/nav-docgen.svg" },
  { name: "관리자", path: "/settings", icon: "/nav-admin.svg" },
];

type SidebarProps = {
  isOpen?: boolean;
  onToggle?: () => void;
}

const Sidebar = ({ isOpen = true, onToggle }: SidebarProps) => {
  const { data: workspacesQA } = useWorkspacesQAQuery()

  return (
    <aside
      className={cx({
        sidebar: true,
        sidebar_open: isOpen,
        sidebar_closed: !isOpen,
      })}
    >
      <div className={cx('sidebar_head')}>
        <Link to="/">
          <div
            className={cx({
              sidebar_logo_box: true,
              sidebar_logo_box_open: isOpen,
              sidebar_logo_box_closed: !isOpen,
            })}
          >
            <img src="/coreiq-logo-light.svg" className={cx('logo_full')} alt="CoreIQ" />
            <img
              src="/logo.png"
              className={cx('logo_small')}
              alt="CoreIQ mini"
            />
          </div>
        </Link>
        <div className={cx('sidebar_toggle')}>
          <img
            src="/sidebar.svg"
            onClick={onToggle}
            aria-label={isOpen ? "사이드바 접기" : "사이드바 펼치기"}
          />
        </div>
      </div>

      <div className={cx('sidebar_search')}>
        <input className={cx('input_primary')} placeholder="Search" />
        <button className={cx('btn_primary_border')}>
          <img src="/side-plus.png" alt="+" width={16} height={16} /> New workspaces
        </button>
      </div>
      <nav className={cx('sidebar_workspaces')}>
      {workspacesQA && <WorkspacesContent workspaces={workspacesQA} isCollapsed={!isOpen} />}

      </nav>

      <nav className={cx('sidebar_nav')}>
        <div>
          {MenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cx('sidebar_item')}
              title={item.name}
            >
              <img src={item.icon} alt="" width={12} />
              <span className={cx('sidebar_label_wrap')}>
                <span className={cx('sidebar_label')}>{item.name}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;