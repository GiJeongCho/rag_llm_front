import { useState } from "react";
import classNames from "classnames/bind";
import Modal from "~/shared/ui/Modal/Modal";
import styles from "./NewQAModal.module.scss";
import ActionButtons from "~/shared/ui/Button/ActionButtons";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type NewQAModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  isLoading?: boolean;
  size?: "md";
};

const NewQAModal = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  size = "md",
}: NewQAModalProps) => {
  const { tx } = useI18n();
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
      title={tx("새 워크스페이스", "New workspace")}
      size={size}
    >
      <form onSubmit={handleSubmit} className={cx("workspace_form")}>
        <div className={cx("form_group")}>
          <label htmlFor="workspace-name" className={cx("form_label")}>
            {tx("워크스페이스 이름", "Workspace name")}
          </label>
          <input
            id="workspace-name"
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            placeholder={tx("새 워크스페이스", "Enter workspace name")}
            className={cx("form_input")}
            autoFocus
            disabled={isLoading}
          />
        </div>

        <ActionButtons
          primaryLabel={tx("생성", "Create")}
          onCancel={handleClose}
          primaryDisabled={!workspaceName.trim() || isLoading}
          primaryLoading={isLoading}
          primaryType="submit"
        />
      </form>
    </Modal>
  );
};

export default NewQAModal;
