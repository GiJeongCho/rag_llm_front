import styles from "../UserSidebar.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type SidebarDocGenProps = {
  isCollapsed: boolean;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
};

const SidebarDocGen = ({
  isCollapsed,
  isActive,
  onClick,
  disabled = false,
  className,
}: SidebarDocGenProps) => {
  const { tx } = useI18n();
  return (
    <button
      type="button"
      className={cx("user_item", {
        collapsed: isCollapsed,
        selected: isActive,
      })}
      title="문서 생성"
      onClick={onClick}
      disabled={disabled}
    >
      <span
        className={cx("icon_mask_md")}
        style={{
          WebkitMaskImage: `url(/nav-docgen.svg)`,
          maskImage: `url(/nav-docgen.svg)`,
        }}
      />
      <span className={cx("user_label_wrap", { collapsed: isCollapsed })}>
        <span className={cx("user_label")}>
          {tx('문서 생성', 'Document generation')}
        </span>
      </span>
    </button>
  );
};

export default SidebarDocGen;
/*
<Link
  key={item.path}
  to={item.path}
  className={cx("user_item", {
    collapsed: !isOpen,
    selected: isActive,
  })}
  title={item.name}
>
  <span
    className={cx("icon_mask_md")}
    style={{
      WebkitMaskImage: `url(${item.icon})`,
      maskImage: `url(${item.icon})`,
    }}
  />
  <span className={cx("user_label_wrap", { collapsed: !isOpen })}>
    <span className={cx("user_label")}>{item.name}</span>
  </span>
</Link>
*/
