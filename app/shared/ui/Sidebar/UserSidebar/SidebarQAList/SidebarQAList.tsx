import classNames from 'classnames/bind';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { WorkspaceListItemType } from '~/api/api';
import useInlineRename from '~/shared/hooks/hooksSidebar/useInlineRename';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import Modal from '~/shared/ui/Modal/Modal';
import QAUploadDocumentsModal from './QADocUploadModal/QADocUploadModal';
import QADropdown from './QADropdown/QADropdown';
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

    const handleWorkspaceClick = (slug: string) => {
        if (rename.isEditingWorkspace(slug)) {
            return;
        }
        if (selectedWorkspaceSlug === slug) {
            setSelectedWorkspaceSlug(null);
        } else {
            setSelectedWorkspaceSlug(slug);
        }
    };

    const filteredWorkspaces = workspaces?.filter(workspace => {
        if (!search) return true;
        if (search.toLowerCase().includes(workspace.name.toLowerCase())) return true;
        if (workspace.threads?.some(thread => thread.name.toLowerCase().includes(search?.toLowerCase() || ''))) return true;

        return false;
    });

    return (
        <div
            className={cx({
                workspace_list: true,
                collapsed: isCollapsed,
            })}>
            {filteredWorkspaces?.map(workspace => {
                const isWorkspaceRouteActive = location.pathname.includes(`/workspace/${workspace.slug}/`);
                const isWorkspaceOpen = isWorkspaceRouteActive || selectedWorkspaceSlug === workspace.slug;
                const isEditingThisWorkspace = rename.isEditingWorkspace(workspace.slug);

                return (
                    <div key={workspace.slug}>
                        <div className={cx('workspace')} onClick={() => handleWorkspaceClick(workspace.slug)} title={workspace.name}>
                            <div
                                className={cx({
                                    workspace_item: true,
                                    selected: isWorkspaceRouteActive || selectedWorkspaceSlug === workspace.slug,
                                })}>
                                <span
                                    className={cx('icon_mask_xs')}
                                    style={{
                                        WebkitMaskImage: `url(/nav-rectangle.svg)`,
                                        maskImage: `url(/nav-rectangle.svg)`,
                                    }}
                                />
                                {!isEditingThisWorkspace && <span className={cx('workspace_item_name')}>{workspace.name}</span>}
                                {isEditingThisWorkspace && (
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
                            <QADropdown
                                variant="workspace"
                                workspaceSlug={workspace.slug}
                                threadSlug={workspace.threads?.[0]?.thread_slug}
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
                            />
                        </div>

                        {isWorkspaceOpen && (
                            <div className={cx('threads')}>
                                {workspace.threads?.map(thread => {
                                    const isThreadActive = location.pathname.includes(`/thread/${thread.thread_slug}/`);
                                    const isEditingThisThread = rename.isEditingThread(workspace.slug, thread.thread_slug);

                                    return (
                                        <div key={thread.id} className={cx('threads_wrap')}>
                                            {!isEditingThisThread && (
                                                <Link
                                                    to={`/workspace/${workspace.slug}/thread/${thread.thread_slug}/chats`}
                                                    className={cx({
                                                        threads_item: true,
                                                        selected: isThreadActive,
                                                    })}
                                                    onClick={e => {
                                                        if (rename.isEditing) {
                                                            e.preventDefault();
                                                        }
                                                    }}>
                                                    {thread.name}
                                                </Link>
                                            )}
                                            {isEditingThisThread && (
                                                <div
                                                    className={cx({
                                                        threads_item: true,
                                                        selected: isThreadActive,
                                                    })}>
                                                    <input
                                                        ref={rename.inputRef}
                                                        className={cx('inline_input')}
                                                        defaultValue={thread.name}
                                                        onChange={rename.onChange}
                                                        onKeyDown={rename.onKeyDown}
                                                        onBlur={rename.onBlur}
                                                        aria-label="쓰레드 이름 변경"
                                                    />
                                                </div>
                                            )}
                                            <QADropdown
                                                variant="thread"
                                                workspaceSlug={workspace.slug}
                                                threadSlug={thread.thread_slug}
                                                trigger={
                                                    <div className={cx('img_wrap')}>
                                                        <img src="/workspace-setting.svg" alt="setting" />
                                                    </div>
                                                }
                                                onRename={() => rename.startThreadRename(workspace.slug, thread.thread_slug, thread.name)}
                                            />
                                        </div>
                                    );
                                })}
                                <div className={cx('threads_new')}>
                                    <img src="/thread-plus.svg" alt="" />
                                    <span className={cx('threads_new_label')}>New Thread</span>
                                </div>
                            </div>
                        )}
                    </div>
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
        </div>
    );
};

export default SidebarQAList;
