import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import Dropdown from '~/shared/ui/Dropdown/Dropdown';
import styles from './QADropdown.module.scss';

const cx = classNames.bind(styles);

type QADropdownProps = {
    trigger: ReactNode;
    variant: 'workspace' | 'thread';
    onUpload?: () => void; // workspace만
    onRename: () => void;
    onSettings?: () => void; // workspace만
    onDelete: () => void;
};

const QADropdown = ({ trigger, variant, onUpload, onRename, onSettings, onDelete }: QADropdownProps) => {
    const isWorkspace = variant === 'workspace';

    return (
        <div className={cx('ws_dropdown')}>
            <Dropdown trigger={trigger} position="right">
                {({ close }) => (
                    <>
                        {isWorkspace && onUpload && (
                            <button
                                className="dropdown_item"
                                onClick={() => {
                                    close();
                                    onUpload();
                                }}>
                                <span className="dropdown_item_icon">⤴</span>
                                문서 업로드
                            </button>
                        )}

                        <button
                            className="dropdown_item"
                            onClick={() => {
                                close();
                                onRename();
                            }}>
                            <span className="dropdown_item_icon">✎</span>
                            이름바꾸기
                        </button>

                        {isWorkspace && onSettings && (
                            <button
                                className="dropdown_item"
                                onClick={() => {
                                    close();
                                    onSettings();
                                }}>
                                <span className="dropdown_item_icon">⚙</span>
                                세팅
                            </button>
                        )}

                        <button
                            className="dropdown_item danger"
                            onClick={() => {
                                close();
                                onDelete();
                            }}>
                            <span className="dropdown_item_icon">🗑</span>
                            삭제
                        </button>
                    </>
                )}
            </Dropdown>
        </div>
    );
};

export default QADropdown;
