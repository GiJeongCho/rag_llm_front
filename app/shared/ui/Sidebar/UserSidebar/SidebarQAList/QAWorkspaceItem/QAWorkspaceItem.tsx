import classNames from 'classnames/bind';
import type { WorkspaceListItemType } from '~/api/api';
import QADropdown from './QADropdown/QADropdown';
import NewThreadItem from './QAThread/NewThreadItem';
import ThreadItem from './QAThread/ThreadItem';
import styles from './QAWorkspaceItem.module.scss';
const cx = classNames.bind(styles);

type QAWorkspaceItemProps = {
    workspace: WorkspaceListItemType;
    isOpen: boolean;
    isActive: boolean;
    isEditing: boolean;
    isCollapsed: boolean;
    onWorkspaceClick: () => void;
    onUpload: () => void;
    onRename: () => void;
    onDelete: () => void;
    onThreadRename: (threadSlug: string, name: string) => void;
    onThreadDelete: (threadSlug: string) => void;
    isEditingThread: (threadSlug: string) => boolean;
    renameInputRef: React.RefObject<HTMLInputElement | null>;
    onRenameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRenameKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    onRenameBlur: () => void;
};

const QAWorkspaceItem = ({
    workspace,
    isOpen,
    isActive,
    isEditing,
    isCollapsed,
    onWorkspaceClick,
    onUpload,
    onRename,
    onDelete,
    onThreadRename,
    onThreadDelete,
    isEditingThread,
    renameInputRef,
    onRenameChange,
    onRenameKeyDown,
    onRenameBlur,
}: QAWorkspaceItemProps) => {
    return (
        <div className={cx({ collapsed: isCollapsed })}>
            <div className={cx('workspace')} onClick={onWorkspaceClick} title={workspace.name}>
                <div className={cx({ workspace_item: true, selected: isActive || isOpen })}>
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
                            ref={renameInputRef}
                            className={cx('inline_input')}
                            defaultValue={workspace.name}
                            onChange={onRenameChange}
                            onKeyDown={onRenameKeyDown}
                            onBlur={onRenameBlur}
                            aria-label="워크스페이스 이름 변경"
                        />
                    )}
                </div>
                <QADropdown
                    variant="workspace"
                    trigger={
                        <div className={cx('img_wrap')}>
                            <img src="/workspace-setting.svg" alt="setting" />
                        </div>
                    }
                    onUpload={onUpload}
                    onRename={onRename}
                    onSettings={() => {}} // settings는 QADropdown 내부에서 처리
                    onDelete={onDelete}
                />
            </div>

            {isOpen && (
                <div className={cx('threads')}>
                    {workspace.threads?.map(thread => (
                        <ThreadItem
                            key={thread.id}
                            workspaceSlug={workspace.slug}
                            thread={thread}
                            isEditing={isEditingThread(thread.thread_slug)}
                            onRename={() => onThreadRename(thread.thread_slug, thread.name)}
                            onDelete={() => onThreadDelete(thread.thread_slug)}
                            renameInputRef={renameInputRef}
                            onRenameChange={onRenameChange}
                            onRenameKeyDown={onRenameKeyDown}
                            onRenameBlur={onRenameBlur}
                        />
                    ))}
                    <NewThreadItem workspaceSlug={workspace.slug} />
                </div>
            )}
        </div>
    );
};

export default QAWorkspaceItem;
