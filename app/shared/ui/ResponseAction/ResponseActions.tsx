import classNames from 'classnames/bind';
import { useState } from 'react';
import styles from './ResponseActions.module.scss';

const cx = classNames.bind(styles);

type ResponseActionsProps = {
    content: string;
    messageId?: string | number;
    onLike?: (id?: string | number) => void;
    onDislike?: (id?: string | number) => void;
    className?: string;
    disabled?: boolean;
};

const ResponseActions = ({ content, messageId, onLike, onDislike, className, disabled }: ResponseActionsProps) => {
    const [copied, setCopied] = useState(false);

    const handleDownload = () => {
        if (disabled) return;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `message-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleCopy = async () => {
        if (disabled) return;
        try {
            await navigator.clipboard.writeText(content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('복사 실패:', error);
        }
    };

    const handleLike = () => {
        if (disabled) return;
        if (onLike) {
            onLike(messageId);
        } else {
            console.log('Like message:', messageId);
        }
    };

    const handleDislike = () => {
        if (disabled) return;
        if (onDislike) {
            onDislike(messageId);
        } else {
            console.log('Dislike message:', messageId);
        }
    };

    return (
        <div className={cx('message_actions', className)}>
            <button className={cx('icon_btn', 'download_btn')} onClick={handleDownload} aria-label="다운로드" disabled={disabled}>
                <img src="/icon-downloadsvg.svg" alt="" />
            </button>
            <button
                className={cx('icon_btn', 'copy_btn', { copied })}
                onClick={handleCopy}
                aria-label={copied ? '복사 완료' : '복사'}
                disabled={disabled}>
                <img src="/icon-copy.svg" alt="" />
            </button>

            <button className={cx('icon_btn', 'like_btn')} onClick={handleLike} aria-label="좋아요" disabled={disabled}>
                <img src="/icon-like.svg" alt="" />
            </button>
            <button className={cx('icon_btn', 'dislike_btn')} onClick={handleDislike} aria-label="싫어요" disabled={disabled}>
                <img src="/icon-dislike.svg" alt="" />
            </button>
        </div>
    );
};

export default ResponseActions;
