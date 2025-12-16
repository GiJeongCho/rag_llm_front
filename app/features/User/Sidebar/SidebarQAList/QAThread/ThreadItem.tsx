import classNames from 'classnames/bind';
import { Link, useLocation } from 'react-router';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import Modal from '~/shared/ui/Modal/Modal';
import { useDeleteManager } from '../../hooks/useDeleteManager';
import useInlineRename from '../../hooks/useInlineRename';
import ThreadDropdown from './ThreadDropdown';
import styles from "./ThreadCommon.module.scss"
import useI18n from '~/shared/hooks/useI18n';
import type {RoutersUsersWorkspaceThreadInfoType} from "~/api/api";

const cx = classNames.bind(styles);

type ThreadItemProps = {
    workspaceSlug: string;
    thread: RoutersUsersWorkspaceThreadInfoType;
};

const ThreadItem = ({ workspaceSlug, thread }: ThreadItemProps) => {
    const location = useLocation();
    const isActive = location.pathname.includes(`/thread/${thread.threadSlug}/`);
    const rename = useInlineRename();
    const deleteManager = useDeleteManager();
    const isEditing = rename.isEditingThread(workspaceSlug, thread.threadSlug);
    const { tx } = useI18n();
    return (
        <>
            <div className={cx('threads_wrap')}>
                {!isEditing && (
                    <Link to={`/workspace/${workspaceSlug}/thread/${thread.threadSlug}/chats`} className={cx({ threads_item: true, selected: isActive })}>
                        {thread.name}
                    </Link>
                )}
                {isEditing && (
                    <div className={cx({ threads_item: true, selected: isActive })}>
                        <input
                            ref={rename.inputRef}
                            className={cx('inline_input')}
                            defaultValue={thread.name}
                            onChange={rename.onChange}
                            onKeyDown={rename.onKeyDown}
                            onBlur={rename.onBlur}
                            aria-label={tx('스레드 이름 변경', 'Rename thread')}
                        />
                    </div>
                )}
                <ThreadDropdown
                    trigger={
                        <div className={cx('img_wrap')}>
                            <img src="/workspace-setting.svg" alt={tx('설정', 'Settings')} />
                        </div>
                    }
                    onRename={() => rename.startThreadRename(workspaceSlug, thread.threadSlug, thread.name)}
                    onDelete={() => deleteManager.requestDelete('thread', workspaceSlug, thread.threadSlug)}
                />
            </div>
            <Modal
                isOpen={rename.isConfirmOpen}
                onClose={rename.cancel}
                title={tx('이름 변경', 'Rename thread')}
                subtitle={tx('수정하시겠습니까?', 'Are you sure you want to rename this thread?')}
                size="sm">
                <ActionButtons
                    primaryLabel={tx('확인', 'Confirm')}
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
                title={tx('스레드 삭제', 'Delete thread')}
                subtitle={tx(
                    '정말 삭제하시겠습니까?',
                    'Are you sure you want to delete this thread? This action cannot be undone.'
                )}
                size="sm">
                <ActionButtons
                    primaryLabel={tx('삭제', 'Delete')}
                    onPrimary={deleteManager.confirmDelete}
                    onCancel={deleteManager.cancelDelete}
                    primaryDisabled={deleteManager.isPending}
                    primaryLoading={deleteManager.isPending}
                    primaryAutoFocus
                />
            </Modal>
        </>
    );
};

export default ThreadItem;
