import classNames from 'classnames/bind';
import { useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router';
import useChatFeedbackMutation from '~/shared/hooks/useChatFeedbackMutation';
import ClientStreamdown from '~/shared/ui/Markdown/ClientStreamdown';
import ResponseActions from '~/shared/ui/ResponseAction/ResponseActions';
import styles from './ChatList.module.scss';

const cx = classNames.bind(styles);

type Msg = {
    id?: string | number;
    chatId?: number;
    content?: string;
    role?: 'user' | 'assistant' | string;
    sentAt?: string;
    reasoningDuration?: number;
    source?: [];
    feedback?: boolean | null;
};

//스트리밍 버블 표시 조건
type Props = {
    chats: Msg[];
    pendingUser?: string;
    streaming?: string;
    isStreaming?: boolean;
    selectedModelName?: string; // 추후 제거
};

const ChatList = ({ chats, pendingUser, streaming, isStreaming, selectedModelName = 'unknown' }: Props) => {
    const listRef = useRef<HTMLUListElement | null>(null);
    const { slug } = useParams();
    console.log('📌 slug:', slug);

    const allMessages = useMemo(() => {
        const messages = [...chats];

        // pendingUser 추가
        if (pendingUser) {
            messages.push({
                id: 'pending-user',
                content: pendingUser,
                role: 'user',
            });
        }
        // 스트리밍 중인 assistant 메시지 추가
        if ((isStreaming || !!streaming) && streaming) {
            messages.push({
                id: 'streaming-assistant',
                content: streaming,
                role: 'assistant',
            });
        }
        return messages;
    }, [chats, pendingUser, streaming, isStreaming]);

    useEffect(() => {
        const el = listRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [allMessages.length]);

    const feedbackMutation = useChatFeedbackMutation({
        slug: slug!,
        category: 'qa',
        onSuccess: () => {
            console.log('피드백 저장 성공');
        },
        onError: error => {
            console.log('피드백 저장 오류 :', error);
        },
    });

    const handleLikeMessage = (chatId: string | number | undefined) => {
        console.log('👍 handleLikeMessage 호출됨, chatId:', chatId);
        console.log('slug:', slug, 'modelName:', selectedModelName);

        if (!chatId) {
            console.log('❌ chatId가 없어서 리턴');
            return;
        }

        console.log('✅ feedbackMutation.mutate 호출 시도');
        feedbackMutation.mutate({
            chatId: Number(chatId),
            like: true,
            modelName: selectedModelName,
            promptId: null,
        });
    };

    const handleDislikeMessage = (chatId: string | number | undefined) => {
        console.log('👎 handleDislikeMessage 호출됨, chatId:', chatId);
        console.log('slug:', slug, 'modelName:', selectedModelName);

        if (!chatId) {
            console.log('❌ chatId가 없어서 리턴');
            return;
        }

        console.log('✅ feedbackMutation.mutate 호출 시도');
        feedbackMutation.mutate({
            chatId: Number(chatId),
            like: false,
            modelName: selectedModelName,
            promptId: null,
        });
    };

    const renderContent = (msg: Msg) => {
        const text = msg.content ?? '';
        if (msg.role === 'user') return text;
        const isStreamingMsg = msg.id === 'streaming-assistant';
        const duration = !isStreamingMsg ? msg.reasoningDuration : undefined;
        return (
            <ClientStreamdown showAvatar={true} reasoningDuration={duration}>
                {text}
            </ClientStreamdown>
        );
    };

    return (
        <>
            {!chats.length && !pendingUser && (
                <div className={cx('chat_null')}>
                    <h2>Welcome to the CoreIQ </h2>
                    <p className={cx('chat_null_description')}>준비되면 메시지를 입력해주세요.</p>
                </div>
            )}
            {allMessages.length > 0 && (
                <ul className={cx('chat_list')} ref={listRef}>
                    {allMessages.map((msg, idx) => {
                        const isUser = msg.role === 'user';
                        const isStreamingMsg = msg.id === 'streaming-assistant' || msg.id === 'pending-user';
                        const timeDisplay =
                            msg.sentAt &&
                            new Date(msg.sentAt).toLocaleTimeString('ko-KR', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                            });

                        return (
                            <li key={msg.id ?? idx} className={cx('item', isUser && 'user', !isUser && 'assistant')}>
                                <div className={cx('bubble')}>
                                    <div className={cx('content')}>{renderContent(msg)}</div>
                                    <div className={cx('bubble_footer')}>
                                        {timeDisplay && <div className={cx('time')}>{timeDisplay}</div>}
                                        {!isUser && !isStreamingMsg && (
                                            <ResponseActions
                                                content={msg.content ?? ''}
                                                messageId={msg.chatId}
                                                feedback={msg.feedback}
                                                onLike={handleLikeMessage}
                                                onDislike={handleDislikeMessage}
                                            />
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
};

export default ChatList;
