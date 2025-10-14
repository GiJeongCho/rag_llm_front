import classNames from 'classnames/bind';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import useDeleteWorkspaceMutation from '~/shared/hooks/useDeleteWorkspaceMutation';
import Dropdown from '~/shared/ui/Dropdown/Dropdown';
import QAUploadDocumentsModal from '../QADocUploadModal/QADocUploadModal';
import styles from './QADropdown.module.scss';

const cx = classNames.bind(styles);

type QADropdownProps = {
    trigger: ReactNode;
    variant: 'workspace' | 'thread';
    position?: 'right';
    workspaceSlug?: string; // workspace 메뉴에서 필요
    threadId?: number; // thread 메뉴에서 필요 (미구현)
    onUpload?: () => void; // workspace only
    onRename?: () => void;
    onSettings?: () => void; // workspace only
    onDelete?: () => void; // 삭제 후 추가 처리 필요 시
    className?: string;
};

const noop = () => {};

const QADropdown = ({
    trigger,
    variant,
    position = 'right',
    workspaceSlug,
    threadId,
    onUpload = noop,
    onRename = noop,
    onSettings = noop,
    onDelete = noop,
    className,
}: QADropdownProps) => {
    const navigate = useNavigate();
    const deleteWorkspaceMutation = useDeleteWorkspaceMutation();
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // console.log("variant", variant);
    // console.log("workspaceSlug", workspaceSlug);
    // console.log("threadId", threadId);

    const handleSettings = () => {
        if (variant === 'workspace' && workspaceSlug) {
            navigate(`/workspace/${workspaceSlug}/setting`);
        }
        onSettings();
    };

    const handleDelete = () => {
        if (variant === 'workspace' && workspaceSlug) {
            deleteWorkspaceMutation.mutate(workspaceSlug, {
                onSuccess: () => {
                    console.log('[QADropdown] delete success', { workspaceSlug });
                    navigate('/');
                    onDelete();
                },
                onError: e => {
                    console.error('[QADropdown] delete error', e);
                },
            });
        } else {
            console.warn('[QADropdown] delete ignored: missing slug or wrong variant', { variant, workspaceSlug });
        }
        // thread 삭제는 추후 API 준비되면 연결
    };

    return (
        <div className={cx('ws_dropdown', className)}>
            <Dropdown trigger={trigger} position={position}>
                {({ close }) => (
                    <>
                        {variant === 'workspace' && (
                            <button
                                className="dropdown_item"
                                onClick={e => {
                                    e.stopPropagation();
                                    close();
                                    onUpload();
                                }}>
                                <span className="dropdown_item_icon">⤴</span>
                                문서 업로드
                            </button>
                        )}
                        <QAUploadDocumentsModal
                            isOpen={isUploadModalOpen}
                            onClose={() => setIsUploadModalOpen(false)}
                            workspaceSlug={workspaceSlug}
                        />
                        <button
                            className="dropdown_item"
                            onClick={e => {
                                e.stopPropagation();
                                close();
                                onRename();
                            }}>
                            <span className="dropdown_item_icon">✎</span>
                            이름바꾸기
                        </button>
                        {variant === 'workspace' && (
                            <button
                                className="dropdown_item"
                                onClick={e => {
                                    e.stopPropagation();
                                    close();
                                    handleSettings();
                                }}>
                                <span className="dropdown_item_icon">⚙</span>
                                세팅
                            </button>
                        )}
                        <button
                            className="dropdown_item danger"
                            onClick={e => {
                                e.stopPropagation();
                                close();
                                handleDelete();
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
