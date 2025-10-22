import classNames from 'classnames/bind';
import { useEffect, useState } from 'react';
import styles from './ResponseActions.module.scss';

const cx = classNames.bind(styles);

type ResponseActionsProps = {
    content: string;
    messageId?: string | number;
    feedback?: boolean | null;
    onLike?: (id?: string | number) => void;
    onDislike?: (id?: string | number) => void;
    className?: string;
    disabled?: boolean;
};

const ResponseActions = ({ content, messageId, feedback, onLike, onDislike, className, disabled }: ResponseActionsProps) => {
    const [copied, setCopied] = useState(false);
    const [downloaded, setDownloaded] = useState(false);
    const [liked, setLiked] = useState(feedback === true);
    const [disliked, setDisliked] = useState(feedback === false);

    useEffect(() => {
        if (feedback === true) {
            setLiked(true);
            setDisliked(false);
        }
        if (feedback === false) {
            setLiked(false);
            setDisliked(true);
        }
        if (feedback === null) {
            setLiked(false);
            setDisliked(false);
        }
    }, [feedback]);

    const handleDownload = () => {
        if (disabled) return;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `message-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);

        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2000);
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

        const newLiked = !liked;
        setLiked(newLiked);

        // dislike와 동시 선택 방지
        if (newLiked && disliked) {
            setDisliked(false);
        }

        if (onLike) {
            onLike(messageId);
        } else {
            console.log('Like message:', messageId);
        }
    };

    const handleDislike = () => {
        if (disabled) return;

        const newDisliked = !disliked;
        setDisliked(newDisliked);

        // like와 동시 선택 방지
        if (newDisliked && liked) {
            setLiked(false);
        }

        if (onDislike) {
            onDislike(messageId);
        } else {
            console.log('Dislike message:', messageId);
        }
    };

    return (
        <div className={cx('message_actions', className)}>
            <button
                className={cx('icon_btn', 'download_btn', { active: downloaded })}
                onClick={handleDownload}
                aria-label="다운로드"
                disabled={disabled}>
                <img src={downloaded ? '/choice.svg' : '/icon-downloadsvg.svg'} alt="" />
            </button>
            <button
                className={cx('icon_btn', 'copy_btn', { active: copied })}
                onClick={handleCopy}
                aria-label={copied ? '복사 완료' : '복사'}
                disabled={disabled}>
                <img src={copied ? '/choice.svg' : '/icon-copy.svg'} alt="" />
            </button>

            <button className={cx('icon_btn', 'like_btn', { active: liked })} onClick={handleLike} aria-label="좋아요" disabled={disabled}>
                <img src={liked ? '/icon-like-true.svg' : '/icon-like.svg'} alt="" />
            </button>
            <button
                className={cx('icon_btn', 'dislike_btn', { active: disliked })}
                onClick={handleDislike}
                aria-label="싫어요"
                disabled={disabled}>
                <img src={disliked ? '/icon-dislike-true.svg' : '/icon-dislike.svg'} alt="" />
            </button>
        </div>
    );
};

export default ResponseActions;
