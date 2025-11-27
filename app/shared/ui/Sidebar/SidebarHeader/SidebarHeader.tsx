import { Link } from "react-router";
import styles from "./SidebarHeader.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

type SidebarHeaderProps = {
  isOpen: boolean;
  onToggle: () => void;
  isAdmin?: boolean;
};

const SidebarHeader = ({ isOpen, onToggle, isAdmin = false  }: SidebarHeaderProps) => {
  const logoLight = isAdmin ? "/coreiq-logo-light-admin.svg" : "/coreiq-logo-light.svg";
  const logoDark = isAdmin ? "/coreiq-logo-dark-admin.svg" : "/coreiq-logo-dark.svg";
  return (
    <div className={cx('sidebar_head', { collapsed: !isOpen })}>
      <Link to="/">
        <div className={cx('sidebar_logo_box', { collapsed: !isOpen })}>
          <img src={logoLight} className={cx('logo_full')} alt="CoreIQ" />
          <img src={logoDark} className={cx('logo_full_dark')} alt="CoreIQ" />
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
  );
};

export default SidebarHeader;