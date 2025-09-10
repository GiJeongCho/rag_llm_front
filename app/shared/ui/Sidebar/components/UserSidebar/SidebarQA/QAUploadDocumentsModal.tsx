import { useCallback, useMemo, useRef, useState } from "react";
import classNames from "classnames/bind";
import Modal from "~/shared/ui/Modal/Modal";
import useFileUploadMutation from "~/features/User/Chat/hooks/useFileUploadMutation";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";
import styles from "./QAUploadDocumentsModal.module.scss";

const cx = classNames.bind(styles);

type UploadItem = {
  id: string;
  file: File;
  name: string;
  status: "ready" | "uploading" | "success" | "error";
};

type UploadDocumentsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  workspaceSlug?: string;
};

const UploadDocumentsModal = ({
  isOpen,
  onClose,
  workspaceSlug,
}: UploadDocumentsModalProps) => {
  const [items, setItems] = useState<UploadItem[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const mutation = useFileUploadMutation(
    useMemo(() => {
      if (workspaceSlug) return { defaultWorkspaces: [workspaceSlug] };
      return { defaultWorkspaces: null };
    }, [workspaceSlug])
  );

  const processFiles = useCallback(
    (files: File[]) => {
      if (!files || files.length === 0) return;

      const next: UploadItem[] = [];
      let i = 0;
      while (i < files.length) {
        const f = files[i];
        if (f) {
          next.push({
            id: `${Date.now()}_${i}_${f.name}`,
            file: f,
            name: f.name,
            status: "ready",
          });
        }
        i = i + 1;
      }
      setItems((prev) => prev.concat(next));

      let j = 0;
      while (j < next.length) {
        const item = next[j];
        setItems((prev) =>
          prev.map((p) => {
            if (p.id === item.id) {
              return { ...p, status: "uploading" };
            }
            return p;
          })
        );

        mutation.mutate(
          { file: item.file },
          {
            onSuccess: () => {
              setItems((prev) =>
                prev.map((p) => {
                  if (p.id === item.id) return { ...p, status: "success" };
                  return p;
                })
              );
            },
            onError: () => {
              setItems((prev) =>
                prev.map((p) => {
                  if (p.id === item.id) return { ...p, status: "error" };
                  return p;
                })
              );
            },
          }
        );
        j = j + 1;
      }
    },
    [mutation]
  );

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClose = () => {
    setItems([]);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="문서 업로드"
      subtitle="원하는 파일을 선택하고 업로드하세요."
      size="md"
    >
      <div className={cx("upload_modal")}>
        <Dropzone
          onFiles={processFiles}
          multiple={true}
          activeClassName={cx("drag_active")}
        />

        {items.length > 0 && (
          <ul className={cx("file_list")}>
            {items.map((item) => {
              let dotClass = "dot_idle";
              if (item.status === "uploading") dotClass = "dot_uploading";
              if (item.status === "success") dotClass = "dot_success";
              if (item.status === "error") dotClass = "dot_error";

              return (
                <li key={item.id} className={cx("file_row")}>
                  <span className={cx("file_name")}>{item.name}</span>
                  <span className={cx("file_status", dotClass)} />
                  <button
                    type="button"
                    className={cx("file_remove")}
                    onClick={() => removeItem(item.id)}
                    aria-label="파일 제거"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className={cx("actions")}>
          <button
            type="button"
            className={cx("btn_primary")}
            onClick={handleClose}
          >
            저장
          </button>
          <button
            type="button"
            className={cx("btn_ghost")}
            onClick={handleClose}
          >
            취소
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default UploadDocumentsModal;
