import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import ContextMenu from '~/shared/ui/ContextMenu/ContextMenu';
import ContextMenuItem from '~/shared/ui/ContextMenu/ContextMenuItem';
import styles from './WorkspaceDropdown.module.scss';

const cx = classNames.bind(styles);

type WorkspaceDropdownProps = {
    trigger: ReactNode;
    onUpload: () => void;
    onRename: () => void;
    onSettings: () => void;
    onDelete: () => void;
};

const WorkspaceDropdown = ({ trigger, onUpload, onRename, onSettings, onDelete }: WorkspaceDropdownProps) => {
    return (
        <ContextMenu trigger={trigger} position="right start" className={cx('workspace_dropdown')}>
            {({ close }) => (
                <>
                    <ContextMenuItem
                        icon={<img src="/drop-upload.svg" alt="upload" />}
                        onClick={() => {
                            close();
                            onUpload();
                        }}>
                        문서 업로드
                    </ContextMenuItem>

                    <ContextMenuItem
                        icon={<img src="/drop-name.svg" alt="rename" />}
                        onClick={() => {
                            close();
                            onRename();
                        }}>
                        이름바꾸기
                    </ContextMenuItem>

                    <ContextMenuItem
                        icon={<img src="/drop-setting.svg" alt="settings" />}
                        onClick={() => {
                            close();
                            onSettings();
                        }}>
                        세팅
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

export default WorkspaceDropdown;
