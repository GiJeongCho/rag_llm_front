import type { ReactNode } from "react";
import classNames from "classnames/bind";
import styles from "./WSDropdown.module.scss";
import Dropdown from "../../../../Dropdown/Dropdown";
import useDeleteWorkspaceMutation from "~/shared/hooks/useDeleteWorkspaceMutation";

const cx = classNames.bind(styles);

type WSDropdownProps = {
  trigger: ReactNode;
  variant: "workspace" | "thread";
  position?: "right";
  workspaceSlug?: string; // workspace 메뉴에서 필요
  threadId?: number;      // thread 메뉴에서 필요 (미구현)
  onUpload?: () => void;           // workspace only
  onRename?: () => void;
  onSettings?: () => void;         // workspace only
  onDelete?: () => void;           // 삭제 후 추가 처리 필요 시
  className?: string;
};

const noop = () => {};

const WSDropdown = ({
  trigger,
  variant,
  position = "right",
  workspaceSlug,
  threadId,
  onUpload = noop,
  onRename = noop,
  onSettings = noop,
  onDelete = noop,
  className,
}: WSDropdownProps) => {
  const deleteWorkspaceMutation = useDeleteWorkspaceMutation();

  const handleDelete = () => {
    if (variant === "workspace" && workspaceSlug) {
      console.log("[WSDropdown] delete click", { workspaceSlug });
      deleteWorkspaceMutation.mutate(workspaceSlug, {
        onSuccess: () => {
          console.log("[WSDropdown] delete success", { workspaceSlug });
          onDelete();
        },
        onError: (e) => {
          console.error("[WSDropdown] delete error", e);
        }
      });
    } else {
      console.warn("[WSDropdown] delete ignored: missing slug or wrong variant", { variant, workspaceSlug });
    }
    // thread 삭제는 추후 API 준비되면 연결
  };

  return (
    <div className={cx("ws_dropdown", className)}>
      <Dropdown trigger={trigger} position={position}>
        {variant === "workspace" && (
          <button className="dropdown_item" onClick={(e) => { e.stopPropagation(); onUpload(); }}>
            <span className="dropdown_item_icon">⤴</span>
            문서 업로드
          </button>
        )}
        <button className="dropdown_item" onClick={(e) => { e.stopPropagation(); onRename(); }}>
          <span className="dropdown_item_icon">✎</span>
          이름바꾸기
        </button>
        {variant === "workspace" && (
          <button className="dropdown_item" onClick={(e) => { e.stopPropagation(); onSettings(); }}>
            <span className="dropdown_item_icon">⚙</span>
            세팅
          </button>
        )}
        <button className="dropdown_item danger" onClick={(e) => { e.stopPropagation(); handleDelete(); }}>
          <span className="dropdown_item_icon">🗑</span>
          삭제
        </button>
      </Dropdown>
    </div>
  );
};

export default WSDropdown;
