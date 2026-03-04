import classNames from 'classnames/bind';
import { useEffect, useRef, useState } from 'react';
import useNewThreadMutation from '../../hooks/useNewThreadMutation';
import styles from './NewThreadItem.module.scss';
import commonStyles from './ThreadCommon.module.scss';
import useI18n from '~/shared/hooks/useI18n';
import { useNavigate } from 'react-router';

const cx = classNames.bind(styles);
const commonCx = classNames.bind(commonStyles);



type NewThreadItemProps = {
    workspaceSlug: string;
};

const NewThreadItem = ({ workspaceSlug }: NewThreadItemProps) => {
    const { tx } = useI18n();
    const [isCreating, setIsCreating] = useState(false);
    const [threadName, setThreadName] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const createThreadMutation = useNewThreadMutation();
    const navigate = useNavigate();

    useEffect(() => {
        if (isCreating && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isCreating]);

    const handleStartCreating = () => {
        setIsCreating(true);
        setThreadName('');
    };

    const handleCancel = () => {
        setIsCreating(false);
        setThreadName('');
    };

    const handleSubmit = () => {
        // 이미 제출 중이면 무시
        if (createThreadMutation.isPending) {
            return;
        }

        if (!threadName.trim()) {
            handleCancel();
            return;
        }

        createThreadMutation.mutate(
            {
                slug: workspaceSlug,
                name: threadName.trim(),
            },
            {
                onSuccess: () => {
                    console.log('[NewThreadItem] thread created');
                    handleCancel();
                },
                onError: error => {
                    console.error('[NewThreadItem] create error', error);
                    alert(tx('스레드 생성 중 오류가 발생했습니다.', 'Failed to create thread.'));
                },
            }
        );
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setThreadName(e.target.value);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSubmit();
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            handleCancel();
        }
    };

    const handleBlur = () => {
        // 이미 제출 중이면 무시
        if (createThreadMutation.isPending) {
            return;
        }

        if (threadName.trim()) {
            handleSubmit();
        } else {
            handleCancel();
        }
    };

    if (isCreating) {
        return (
            <div className={commonCx('threads_wrap')}>
                <div className={commonCx('threads_item', 'creating')}>
                    <input
                        ref={inputRef}
                        className={commonCx('inline_input')}
                        placeholder={tx('새 스레드 이름...', 'New thread name...')}
                        value={threadName}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        onBlur={handleBlur}
                        disabled={createThreadMutation.isPending}
                        aria-label={tx('새 스레드 이름', 'New thread name')}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className={cx('threads_new')} onClick={handleStartCreating}>
            <img src="/thread-plus.svg" alt="" />
            <span className={cx('threads_new_label')}>New Thread</span>
        </div>
    );
};

export default NewThreadItem;
