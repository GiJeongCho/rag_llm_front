import Modal from "~/shared/ui/Modal/Modal";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";
import ActionButtons from "~/shared/ui/Button/ActionButtons";
import classNames from "classnames/bind";
import styles from "./QAUploadDocumentsModal.module.scss";
import { useUploadProcessor } from "./hooks/useUploadProcessor";
import { useServerDocuments } from "./hooks/useServerDocuments";
import { UploadList } from "./UploadedList/UploadedList";
import { ServerDocumentsList } from "./ServerDocumentsList/ServerDocumentsList";

const cx = classNames.bind(styles);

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
  const { items, isUploading, processFiles, removeItem, reset } =
    useUploadProcessor(workspaceSlug, isOpen);

  const { documents, removeServerDocument, isDeleting } = useServerDocuments(
    workspaceSlug,
    isOpen
  );

  const handleClose = () => {
    reset();
    onClose();
  };

  const hasPendingOrError = items.some((it) => it.status !== "success");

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
          disabled={isUploading}
        />

        <div className={cx("file_list_container")}>
          {hasPendingOrError && (
            <UploadList items={items} onRemove={removeItem} />
          )}
          {documents.length > 0 && (
            <ServerDocumentsList
              documents={documents}
              onRemove={removeServerDocument}
              disabled={isDeleting}
            />
          )}
        </div>

        <ActionButtons primaryLabel="닫기" onPrimary={handleClose} />
      </div>
    </Modal>
  );
};

export default UploadDocumentsModal;
