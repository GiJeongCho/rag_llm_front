import classNames from 'classnames/bind';
import { useUploadProcessor } from '~/shared/hooks/hooksDocuments/useUploadProcessor';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import { UploadList } from '~/shared/ui/DocumentUpload/UploadList/UploadList';
import Dropzone from '~/shared/ui/Dropzone/Dropzone';
import Modal from '~/shared/ui/Modal/Modal';
import { useServerDocuments } from '../../../../../hooks/hooksDocuments/useServerDocuments';
import { useDuplicateUploadResolver } from '../../../../../hooks/useDuplicateUploadResolver';
import { ServerDocumentsList } from '../../../../DocumentUpload/ServerDocumentsList/ServerDocumentsList';
import styles from './QADocUploadModal.module.scss';

const cx = classNames.bind(styles);

type UploadDocumentsModalProps = {
    isOpen: boolean;
    onClose: () => void;
    workspaceSlug?: string;
};

const QADocUploadModal = ({ isOpen, onClose, workspaceSlug }: UploadDocumentsModalProps) => {
    const { items, isUploading, processFiles, removeItem, reset } = useUploadProcessor(workspaceSlug, isOpen);
    const { documents, removeServerDocument, isDeleting } = useServerDocuments(workspaceSlug, isOpen);
    const titles = documents.map(d => d.title);
    const handleFiles = useDuplicateUploadResolver(titles, processFiles, {
        enabled: isOpen,
        message: '같은 제목의 문서가 이미 존재합니다.\n이름을 변경하여 업로드하시겠습니까?',
    });

    const handleClose = () => {
        reset();
        onClose();
    };

    const hasPendingOrError = items.some(it => it.status !== 'success');

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="문서 업로드" subtitle="원하는 파일을 선택하고 업로드하세요." size="md">
            <div className={cx('upload_modal')}>
                <Dropzone onFiles={handleFiles} multiple={true} activeClassName={cx('drag_active')} disabled={isUploading} />

                <div className={cx('file_list_container')}>
                    {hasPendingOrError && <UploadList items={items} onRemove={removeItem} disabled={isUploading} />}
                    {documents.length > 0 && (
                        <ServerDocumentsList documents={documents} onRemove={removeServerDocument} disabled={isDeleting} />
                    )}
                    {documents.length === 0 && !hasPendingOrError && (
                        <div className={cx('empty_documents')}>
                            <h3>아직 업로드 중인 파일이나 등록된 문서가 없습니다.</h3>
                            <p>파일을 드래그 하거나 클릭하여 업로드를 시작하세요</p>
                        </div>
                    )}
                </div>

                <ActionButtons primaryLabel="닫기" onPrimary={handleClose} />
            </div>
        </Modal>
    );
};

export default QADocUploadModal;
