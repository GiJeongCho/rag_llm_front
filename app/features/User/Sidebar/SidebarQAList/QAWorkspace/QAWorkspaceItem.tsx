import classNames from 'classnames/bind';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { WorkspaceListItemType } from '~/api/api';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import Modal from '~/shared/ui/Modal/Modal';
import { useDeleteManager } from '../../hooks/useDeleteManager';
import useInlineRename from '../../hooks/useInlineRename';
import QADocUploadModal from './QADocUploadModal/QADocUploadModal';
import styles from './QAWorkspaceItem.module.scss';
import WorkspaceDropdown from './WorkspaceDropdown';

const cx = classNames.bind(styles);

type QAWorkspaceItemProps = {
    workspace: WorkspaceListItemType;
    isActive: boolean;
    onWorkspaceClick: () => void;
};

const QAWorkspaceItem = ({ workspace, isActive, onWorkspaceClick }: QAWorkspaceItemProps) => {
    const rename = useInlineRename();
    const deleteManager = useDeleteManager();
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadWorkspaceSlug, setUploadWorkspaceSlug] = useState<string | null>(null);
    const isEditing = rename.isEditingWorkspace(workspace.slug);
    const navigate = useNavigate();
    return (
        <>
            <div className={cx('workspace')} onClick={onWorkspaceClick} title={workspace.name}>
                <div className={cx({ workspace_item: true, selected: isActive })}>
                    <span
                        className={cx('icon_mask_xs')}
                        style={{
                            WebkitMaskImage: `url(/nav-rectangle.svg)`,
                            maskImage: `url(/nav-rectangle.svg)`,
                        }}
                    />
                    {!isEditing && <span className={cx('workspace_item_name')}>{workspace.name}</span>}
                    {isEditing && (
                        <input
                            ref={rename.inputRef}
                            className={cx('inline_input')}
                            defaultValue={workspace.name}
                            onChange={rename.onChange}
                            onKeyDown={rename.onKeyDown}
                            onBlur={rename.onBlur}
                            aria-label="워크스페이스 이름 변경"
                        />
                    )}
                </div>
                <WorkspaceDropdown
                    trigger={
                        <div className={cx('img_wrap')}>
                            <img src="/workspace-setting.svg" alt="setting" />
                        </div>
                    }
                    onUpload={() => {
                        setIsUploadOpen(true);
                        setUploadWorkspaceSlug(workspace.slug);
                    }}
                    onRename={() => rename.startWorkspaceRename(workspace.slug, workspace.name)}
                    onSettings={() => {
                        navigate(`/workspace/${workspace.slug}/setting`);
                    }}
                    onDelete={() => deleteManager.requestDelete('workspace', workspace.slug)}
                />
            </div>

            <Modal isOpen={rename.isConfirmOpen} onClose={rename.cancel} title="이름 변경" subtitle="수정하시겠습니까?" size="sm">
                <ActionButtons
                    primaryLabel="확인"
                    onPrimary={rename.confirm}
                    onCancel={rename.cancel}
                    primaryDisabled={rename.isSubmitting}
                    primaryLoading={rename.isSubmitting}
                    primaryAutoFocus
                />
            </Modal>
            <Modal
                isOpen={deleteManager.isDeleteModalOpen}
                onClose={deleteManager.cancelDelete}
                title="워크스페이스 삭제"
                subtitle="정말 삭제하시겠습니까?"
                size="sm">
                <ActionButtons
                    primaryLabel="삭제"
                    onPrimary={deleteManager.confirmDelete}
                    onCancel={deleteManager.cancelDelete}
                    primaryDisabled={deleteManager.isPending}
                    primaryLoading={deleteManager.isPending}
                    primaryAutoFocus
                />
            </Modal>
            <QADocUploadModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                workspaceSlug={uploadWorkspaceSlug ?? undefined}
            />
        </>
    );
};

export default QAWorkspaceItem;
