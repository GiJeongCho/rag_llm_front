import styles from "../UserSidebar.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

type SidebarSummaryProps = {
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
}: SidebarSummaryProps) => {
  return (
    <button
      type="button"
      className={cx("user_item", className, {
        collapsed: !isCollapsed,
        selected: isActive,
      })}
      title="텍스트 요약"
      onClick={onClick}
      disabled={disabled}
    >
      <span
        className={cx("icon_mask_md")}
        style={{
          WebkitMaskImage: `url(/nav-summary.svg)`,
          maskImage: `url(/nav-summary.svg)`,
        }}
      />
      <span className={cx("user_label_wrap", { collapsed: isCollapsed })}>
        <span className={cx("user_label")}>텍스트 요약</span>
      </span>
    </button>
  );
};

export default SidebarDocGen;
