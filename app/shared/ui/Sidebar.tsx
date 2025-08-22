// app/shared/ui/Sidebar.tsx
import { Link } from "react-router";
import coreIQLogo from "~/../public/coreiq-logo-light.svg";
import logoSmall from "~/../public/logo.png";
import navRectangle from "~/../public/nav-rectangle.svg";
import navAdmin from "~/../public/nav-admin.svg";
import navSummary from "~/../public/nav-summary.svg";
import navDocGen from "~/../public/nav-docgen.svg";
import sidebar from "~/../public/sidebar.svg";
import sidePlus from "~/../public/side-plus.png";
import styles from "./Sidebar.module.scss";

interface SidebarProps {
  isOpen?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({ isOpen = true, onToggle }: SidebarProps) {
  const workspace = [{ name: "워크스페이스", path: "/", icon: navRectangle }];
  const MenuItems = [
    { name: "텍스트 요약", path: "/text-summary", icon: navSummary },
    { name: "문서 생성", path: "/document-search", icon: navDocGen },
    { name: "관리자", path: "/settings", icon: navAdmin },
  ];

  return (
    <aside
      className={`${styles.sidebar} ${
        isOpen ? styles.sidebar__open : styles.sidebar__closed
      }`}
    >
      <div className={styles.sidebar__head}>
        <Link to="/">
          <div
            className={`${styles.sidebar__logo_box} ${
              isOpen
                ? styles.sidebar__logo_box__open
                : styles.sidebar__logo_box__closed
            }`}
          >
            <img src={coreIQLogo} className={styles.logo__full} alt="CoreIQ" />
            <img
              src={logoSmall}
              className={styles.logo__small}
              alt="CoreIQ mini"
            />
          </div>
        </Link>
        <div className={styles.sidebar__toggle}>
          <img
            src={sidebar}
            onClick={onToggle}
            aria-label={isOpen ? "사이드바 접기" : "사이드바 펼치기"}
          />
        </div>
      </div>

      <div className={styles.sidebar__search}>
        <input className={styles.input__primary} placeholder="Search" />
        <button className={styles.btn__primary_border}>
          <img src={sidePlus} alt="+" width={16} height={16} /> New Workspace
        </button>
      </div>

      <nav className={styles.sidebar__nav}>
        <Link
          to={workspace[0].path}
          className={styles.sidebar__item}
          title={workspace[0].name}
        >
          <img src={workspace[0].icon} alt="" width={12} />
          <span className={styles.sidebar__label_wrap}>
            <span className={styles.sidebar__label}>{workspace[0].name}</span>
          </span>
        </Link>
        <div>
          {MenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={styles.sidebar__item}
              title={item.name}
            >
              <img src={item.icon} alt="" width={12} />
              <span className={styles.sidebar__label_wrap}>
                <span className={styles.sidebar__label}>{item.name}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
