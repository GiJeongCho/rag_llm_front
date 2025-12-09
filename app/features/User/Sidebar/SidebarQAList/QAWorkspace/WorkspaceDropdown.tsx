import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import ContextMenu from '~/shared/ui/ContextMenu/ContextMenu';
import ContextMenuItem from '~/shared/ui/ContextMenu/ContextMenuItem';
import styles from './WorkspaceDropdown.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type WorkspaceDropdownProps = {
    trigger: ReactNode;
    onUpload: () => void;
    onRename: () => void;
    onSettings: () => void;
    onDelete: () => void;
};

const WorkspaceDropdown = ({ trigger, onUpload, onRename, onSettings, onDelete }: WorkspaceDropdownProps) => {
    const { tx } = useI18n();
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
                        {tx('문서 업로드', 'Upload document')}
                    </ContextMenuItem>

                    <ContextMenuItem
                        icon={<img src="/drop-name.svg" alt="rename" />}
                        onClick={() => {
                            close();
                            onRename();
                        }}>
                        {tx('이름바꾸기', 'Rename')}
                    </ContextMenuItem>

                    <ContextMenuItem
                        icon={<img src="/drop-setting.svg" alt="settings" />}
                        onClick={() => {
                            close();
                            onSettings();
                        }}>
                        {tx('세팅', 'Settings')}
                    </ContextMenuItem>

                    <ContextMenuItem
                        icon={<img src="/trash.svg" alt="delete" />}
                        variant="danger"
                        onClick={() => {
                            close();
                            onDelete();
                        }}>
                        {tx('삭제', 'Delete')}
                    </ContextMenuItem>
                </>
            )}
        </ContextMenu>
    );
};

export default WorkspaceDropdown;
