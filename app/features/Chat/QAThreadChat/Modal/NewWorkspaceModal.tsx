import { useState } from "react";
import classNames from "classnames/bind";
import Modal from "~/shared/ui/Modal/Modal";
import styles from "./NewWorkspaceModal.module.scss";

const cx = classNames.bind(styles);

type NewWorkspaceModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  isLoading?: boolean;
  size?: "sm" | "md" | "lg";
};

const NewWorkspaceModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false,
  size = "md"
}: NewWorkspaceModalProps) => {
  const [workspaceName, setWorkspaceName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (workspaceName.trim()) {
      onSubmit(workspaceName.trim());
      setWorkspaceName("");
    }
  };

  const handleClose = () => {
    setWorkspaceName("");
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title="새 워크스페이스"
      size={size}
    >
      <form onSubmit={handleSubmit} className={cx("workspace_form")}>
        <div className={cx("form_group")}>
          <label htmlFor="workspace-name" className={cx("form_label")}>
            워크스페이스 이름
          </label>
          <input
            id="workspace-name"
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            placeholder="새 워크스페이스"
            className={cx("form_input")}
            autoFocus
            disabled={isLoading}
          />
        </div>
        
        <div className={cx("form_actions")}>
          <button
            type="button"
            onClick={handleClose}
            className={cx("btn_cancel")}
            disabled={isLoading}
          >
            취소
          </button>
          <button
            type="submit"
            className={cx("btn_submit")}
            disabled={!workspaceName.trim() || isLoading}
          >
            {isLoading ? "생성 중..." : "생성"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default NewWorkspaceModal;