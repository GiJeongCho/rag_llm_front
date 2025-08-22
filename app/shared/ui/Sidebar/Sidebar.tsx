// app/shared/ui/Sidebar.tsx
import { Link } from "react-router";
import coreIQLogo from "~/../public/coreiq-logo-light.svg";
import logoSmall from "~/../public/logo.png";
import navAdmin from "~/../public/nav-admin.svg";
import navSummary from "~/../public/nav-summary.svg";
import navDocGen from "~/../public/nav-docgen.svg";
import sidebar from "~/../public/sidebar.svg";
import sidePlus from "~/../public/side-plus.png";
import styles from "./Sidebar.module.scss";
import classNames from "classnames/bind";
import useWorkspacesQuery from "~/shared/hooks/useWorkspacesQuery";
import WorkspacesContent from "./WorkspacesContent/WorkspacesContent";
const cx = classNames.bind(styles);

const MenuItems = [
  { name: "텍스트 요약", path: "/text-summary", icon: navSummary },
  { name: "문서 생성", path: "/document-search", icon: navDocGen },
  { name: "관리자", path: "/settings", icon: navAdmin },
];

type SidebarProps = {
  isOpen?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({ isOpen = true, onToggle }: SidebarProps) {
  const { data: workspaces } = useWorkspacesQuery()

  return (
    <aside
      className={cx({
        sidebar: true,
        sidebar__open: isOpen,
        sidebar__closed: !isOpen,
      })}
    >
      <div className={cx('sidebar__head')}>
        <Link to="/">
          <div
            className={cx({
              sidebar__logo_box: true,
              sidebar__logo_box__open: isOpen,
              sidebar__logo_box__closed: !isOpen,
            })}
          >
            <img src={coreIQLogo} className={cx('logo__full')} alt="CoreIQ" />
            <img
              src={logoSmall}
              className={cx('logo__small')}
              alt="CoreIQ mini"
            />
          </div>
        </Link>
        <div className={cx('sidebar__toggle')}>
          <img
            src={sidebar}
            onClick={onToggle}
            aria-label={isOpen ? "사이드바 접기" : "사이드바 펼치기"}
          />
        </div>
      </div>

      <div className={cx('sidebar__search')}>
        <input className={cx('input__primary')} placeholder="Search" />
        <button className={cx('btn__primary_border')}>
          <img src={sidePlus} alt="+" width={16} height={16} /> New workspaces
        </button>
      </div>

      <nav className={cx('sidebar__nav')}>
        {workspaces && <WorkspacesContent workspaces={workspaces} isCollapsed={!isOpen} />}
        <div>
          {MenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cx('sidebar__item')}
              title={item.name}
            >
              <img src={item.icon} alt="" width={12} />
              <span className={cx('sidebar__label_wrap')}>
                <span className={cx('sidebar__label')}>{item.name}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
