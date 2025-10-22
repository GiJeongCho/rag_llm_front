import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import ContextMenu from '~/shared/ui/ContextMenu/ContextMenu';
import ContextMenuItem from '~/shared/ui/ContextMenu/ContextMenuItem';
import styles from './ThreadDropdown.module.scss';

const cx = classNames.bind(styles);

type ThreadDropdownProps = {
    trigger: ReactNode;
    onRename: () => void;
    onDelete: () => void;
};

const ThreadDropdown = ({ trigger, onRename, onDelete }: ThreadDropdownProps) => {
    return (
        <ContextMenu trigger={trigger} position="right start" className={cx('thread_dropdown')}>
            {({ close }) => (
                <>
                    <ContextMenuItem
                        icon={<img src="/edit.svg" alt="rename" />}
                        onClick={() => {
                            close();
                            onRename();
                        }}>
                        이름바꾸기
                    </ContextMenuItem>

                    <ContextMenuItem
                        icon={<img src="/trash.svg" alt="delete" />}
                        variant="danger"
                        onClick={() => {
                            close();
                            onDelete();
                        }}>
                        삭제
                    </ContextMenuItem>
                </>
            )}
        </ContextMenu>
    );
};

export default ThreadDropdown;
