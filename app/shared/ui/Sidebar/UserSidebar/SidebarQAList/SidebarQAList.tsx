import classNames from 'classnames/bind';
import { useState } from 'react';
import { useLocation } from 'react-router';
import type { WorkspaceListItemType } from '~/api/api';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import Modal from '~/shared/ui/Modal/Modal';
import { useDeleteManager } from '~/shared/ui/Sidebar/UserSidebar/hooks/useDeleteManager';
import useInlineRename from '~/shared/ui/Sidebar/UserSidebar/hooks/useInlineRename';
import QAUploadDocumentsModal from './QAWorkspaceItem/QADropdown/QADocUploadModal/QADocUploadModal';
import QAWorkspaceItem from './QAWorkspaceItem/QAWorkspaceItem';
import styles from './SidebarQAList.module.scss';

const cx = classNames.bind(styles);

type QAListProps = {
    workspaces: WorkspaceListItemType[];
    isCollapsed?: boolean;
    search: string | null;
};

const SidebarQAList = ({ workspaces, isCollapsed = false, search }: QAListProps) => {
    const location = useLocation();
    const [selectedWorkspaceSlug, setSelectedWorkspaceSlug] = useState<string | null>(null);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadWorkspaceSlug, setUploadWorkspaceSlug] = useState<string | null>(null);

    const rename = useInlineRename();
    const deleteManager = useDeleteManager();

    const handleWorkspaceClick = (slug: string) => {
        if (rename.isEditingWorkspace(slug)) return;
        setSelectedWorkspaceSlug(selectedWorkspaceSlug === slug ? null : slug);
    };

    const filteredWorkspaces = workspaces?.filter(workspace => {
        if (!search) return true;
        if (workspace.name.toLowerCase().includes(search.toLowerCase())) return true;
        if (workspace.threads?.some(thread => thread.name.toLowerCase().includes(search.toLowerCase()))) return true;
        return false;
    });

    return (
        <div className={cx({ workspace_list: true, collapsed: isCollapsed })}>
            {filteredWorkspaces?.map(workspace => {
                const isActive = location.pathname.includes(`/workspace/${workspace.slug}/`);
                const isOpen = isActive || selectedWorkspaceSlug === workspace.slug;

                return (
                    <QAWorkspaceItem
                        key={workspace.slug}
                        workspace={workspace}
                        isOpen={isOpen}
                        isActive={isActive}
                        isEditing={rename.isEditingWorkspace(workspace.slug)}
                        isCollapsed={isCollapsed}
                        onWorkspaceClick={() => handleWorkspaceClick(workspace.slug)}
                        onUpload={() => {
                            setIsUploadOpen(true);
                            setUploadWorkspaceSlug(workspace.slug);
                        }}
                        onRename={() => rename.startWorkspaceRename(workspace.slug, workspace.name)}
                        onDelete={() => deleteManager.requestDelete('workspace', workspace.slug)}
                        onThreadRename={(threadSlug, name) => rename.startThreadRename(workspace.slug, threadSlug, name)}
                        onThreadDelete={threadSlug => deleteManager.requestDelete('thread', workspace.slug, threadSlug)}
                        isEditingThread={threadSlug => rename.isEditingThread(workspace.slug, threadSlug)}
                        renameInputRef={rename.inputRef}
                        onRenameChange={rename.onChange}
                        onRenameKeyDown={rename.onKeyDown}
                        onRenameBlur={rename.onBlur}
                    />
                );
            })}

            <QAUploadDocumentsModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                workspaceSlug={uploadWorkspaceSlug ?? undefined}
            />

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
                title={deleteManager.deleteTarget?.type === 'workspace' ? '워크스페이스 삭제' : '스레드 삭제'}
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
        </div>
    );
};

export default SidebarQAList;
