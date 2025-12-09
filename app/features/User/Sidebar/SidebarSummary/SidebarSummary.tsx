import styles from "../UserSidebar.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";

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
  const { tx } = useI18n();
  return (
    <button
      type="button"
      className={cx("user_item", className, {
        collapsed: isCollapsed,
        selected: isActive,
      })}
      title="문서 요약"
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
        <span className={cx("user_label")}>{tx('문서 요약', 'Text summarization')}</span>
      </span>
    </button>
  );
};

export default SidebarDocGen;
