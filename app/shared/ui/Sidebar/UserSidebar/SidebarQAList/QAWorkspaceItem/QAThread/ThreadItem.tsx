import classNames from 'classnames/bind';
import { Link, useLocation } from 'react-router';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import Modal from '~/shared/ui/Modal/Modal';
import { useDeleteManager } from '../../../hooks/useDeleteManager';
import useInlineRename from '../../../hooks/useInlineRename';
import QADropdown from '../QADropdown/QADropdown';
import styles from './ThreadItem.module.scss';

const cx = classNames.bind(styles);

type ThreadItemProps = {
    workspaceSlug: string;
    thread: any;
};

const ThreadItem = ({ workspaceSlug, thread }: ThreadItemProps) => {
    const location = useLocation();
    const isActive = location.pathname.includes(`/thread/${thread.thread_slug}/`);
    const rename = useInlineRename();
    const deleteManager = useDeleteManager();
    const isEditing = rename.isEditingThread(workspaceSlug, thread.thread_slug);
    return (
        <>
            <div className={cx('threads_wrap')}>
                {!isEditing && (
                    <Link
                        to={`/workspace/${workspaceSlug}/thread/${thread.thread_slug}/chats`}
                        className={cx({ threads_item: true, selected: isActive })}>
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
                            aria-label="쓰레드 이름 변경"
                        />
                    </div>
                )}
                <QADropdown
                    variant="thread"
                    trigger={
                        <div className={cx('img_wrap')}>
                            <img src="/workspace-setting.svg" alt="setting" />
                        </div>
                    }
                    onRename={() => rename.startThreadRename(workspaceSlug, thread.thread_slug, thread.name)}
                    onDelete={() => deleteManager.requestDelete('thread', workspaceSlug, thread.thread_slug)}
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
                title="스레드 삭제"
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
        </>
    );
};

export default ThreadItem;
