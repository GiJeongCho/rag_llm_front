import classNames from 'classnames/bind';
import { Link, useLocation } from 'react-router';
import QADropdown from '../QADropdown/QADropdown';
import styles from './ThreadItem.module.scss';

const cx = classNames.bind(styles);

type ThreadItemProps = {
    workspaceSlug: string;
    thread: any;
    isEditing: boolean;
    onRename: () => void;
    onDelete: () => void;
    renameInputRef: React.RefObject<HTMLInputElement | null>;
    onRenameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRenameKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    onRenameBlur: () => void;
};

const ThreadItem = ({
    workspaceSlug,
    thread,
    isEditing,
    onRename,
    onDelete,
    renameInputRef,
    onRenameChange,
    onRenameKeyDown,
    onRenameBlur,
}: ThreadItemProps) => {
    const location = useLocation();
    const isActive = location.pathname.includes(`/thread/${thread.thread_slug}/`);

    return (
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
                        ref={renameInputRef}
                        className={cx('inline_input')}
                        defaultValue={thread.name}
                        onChange={onRenameChange}
                        onKeyDown={onRenameKeyDown}
                        onBlur={onRenameBlur}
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
                onRename={onRename}
                onDelete={onDelete}
            />
        </div>
    );
};

export default ThreadItem;
