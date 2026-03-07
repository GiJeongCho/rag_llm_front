import classNames from 'classnames/bind';
import { useEffect, useMemo, useRef, useLayoutEffect, useState } from 'react';
import { useParams } from 'react-router';
import useChatFeedbackMutation from '~/shared/hooks/useChatFeedbackMutation';
import ClientStreamdown from '~/shared/ui/Markdown/ClientStreamdown';
import ResponseActions from '~/shared/ui/ResponseAction/ResponseActions';
import { useSessionCheck } from '~/shared/hooks/useSessionCheck';
import useI18n from '~/shared/hooks/useI18n';
import styles from './ChatList.module.scss';
import { useAvatar } from '~/shared/hooks/useAvatar';
import Loading from '~/shared/ui/Loading/Loading';

const cx = classNames.bind(styles);

type Msg = {
    id?: string | number;
    chatId?: number;
    content?: string;
    role?: 'user' | 'assistant' | string;
    sentAt?: string;
    reasoningDuration?: number;
    sources?: any[];
    feedback?: boolean | null;
};

// 유저 메시지 길이 제한 및 더보기 처리 컴포넌트
const UserMessageContent = ({ text }: { text: string }) => {
    const { tx } = useI18n();
    const [isExpanded, setIsExpanded] = useState(false);
    const MAX_LENGTH = 1000; // 최대 표시 길이

    if (!text || text.length <= MAX_LENGTH) {
        return <>{text}</>;
    }

    return (
        <>
            <div>{isExpanded ? text : `${text.slice(0, MAX_LENGTH)}...`}</div>
            <button
                type="button"
                className={cx('expand_btn')}
                onClick={e => {
                    e.stopPropagation();
                    setIsExpanded(!isExpanded);
                }}
            >
                {isExpanded ? tx('접기', 'Collapse') : tx('더보기', 'Show more')}
            </button>
        </>
    );
};


//스트리밍 버블 표시 조건
type Props = {
    chats: Msg[];
    pendingUser?: string;
    streaming?: string;
    isStreaming?: boolean;
    selectedModelName?: string; // 추후 제거
    streamingSources?: any[];
};

const ChatList = ({ chats, pendingUser, streaming, isStreaming, selectedModelName = 'unknown', streamingSources }: Props) => {
    const listRef = useRef<HTMLUListElement | null>(null);
    const { slug } = useParams();
    // console.log('📌 slug:', slug);
    const { user } = useSessionCheck();
    const { tx, lang } = useI18n();
    const { avatarIndex, initialOnly } = useAvatar();
    const pendingItemRef = useRef<HTMLLIElement | null>(null);
    const anchoredRef = useRef(false);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);



    const allMessages = useMemo(() => {
        const messages = [...chats];
    
        if (pendingUser) {
            messages.push({
                id: 'pending-user',
                content: pendingUser,
                role: 'user',
            });
        }
    
        if ((isStreaming || !!streaming) && streaming) {
            messages.push({
                id: 'streaming-assistant',
                content: streaming,
                role: 'assistant',
                sources: streamingSources,
            });
        }

        else if (isStreaming && !streaming) {
            messages.push({
                id: 'loading-indicator',
                role: 'assistant',
                content:'',
            });
        }
    
        return messages;
    }, [chats, pendingUser, streaming, isStreaming, streamingSources]);
    

    useLayoutEffect(() => {
        if (!pendingUser) return;
        if (!pendingItemRef.current) return;
        if (anchoredRef.current) return;
    
        const container = scrollContainerRef.current;
        if (!container) return;
    
        const itemRect = pendingItemRef.current.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
    
        const TOP_OFFSET = 16;
    
        container.scrollTop += itemRect.top - containerRect.top - TOP_OFFSET;
    
        anchoredRef.current = true;
    }, [pendingUser]);
    
    

    // 2) 일반 하단 스크롤(답변 등)은 pendingUser 없을 때만
    // useEffect(() => {
    //     if (pendingUser) return;

    //     const list = listRef.current;
    //     const el = (list?.closest?.('[data-scroll-container]') as HTMLElement | null) ?? list;
    //     if (!el) return;

    //     el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    // }, [allMessages.length, pendingUser]);

    // useLayoutEffect(() => {
    //     console.log('⬆️ layout effect: pendingUser');
    //   }, [pendingUser]);

    //   useEffect(() => {
    //     console.log('⬇️ effect: scroll bottom');
    //   }, [allMessages.length, pendingUser]);

    // 중복 하단 스크롤 제거: 위의 상단 포커싱을 덮어쓰는 것을 방지

    useEffect(() => {
        if (!pendingUser) {
            anchoredRef.current = false;
        }
    }, [pendingUser]);
    
    const feedbackMutation = useChatFeedbackMutation({
        slug: slug!,
        category: 'qna',
        onSuccess: () => {
            console.log('피드백 저장 성공');
        },
        onError: error => {
            console.log('피드백 저장 오류 :', error);
        },
    });

    const emptyRandomText = useMemo(() => {
        const candidates: string[] = [];
        candidates.push(tx('준비되면 메시지를 입력해주세요.', 'Type a message when you are ready.'));
        candidates.push(tx('무엇을 도와드릴까요?', 'How can I help?'));
        candidates.push(tx('무슨 작업을 하고 계신가요?', 'What are you working on?'));
        candidates.push(tx('무엇을 함께 해결해볼까요?', 'What shall we solve together?'));
        candidates.push(tx('궁금한 점을 말씀해주세요.', 'Ask me anything.'));
        if (user && user.name) {
            candidates.push(tx(`${user.name}님, 좋은 하루예요!😄`, `Have a great day, ${user.name}!😄`));
            candidates.push(tx(`${user.name}님, 시작할 준비 되셨나요?`, `Ready to start, ${user.name}?`));
            candidates.push(tx(`${user.name}님, 편하게 말씀해 주세요 🙂`, `Feel free to ask, ${user.name} 🙂`));
            candidates.push(tx(`${user.name}님과 함께 문제를 해결해드릴게요.`, `Let's solve it together, ${user.name}.`));
            candidates.push(tx(`${user.name}님, 오늘 어떤 도움을 드리면 될까요?`, `How can I assist you today, ${user.name}?`));
        }
        const index = Math.floor(Math.random() * candidates.length);
        return candidates[index];
    }, [user?.name, lang]);

    const handleLikeMessage = (chatId: string | number | undefined) => {
        console.log('👍 handleLikeMessage 호출됨, chatId:', chatId);

        if (!chatId) {
            console.log('❌ chatId가 없어서 리턴');
            return;
        }

        console.log('✅ feedbackMutation.mutate 호출 시도');
        feedbackMutation.mutate({
            chatId: Number(chatId),
            like: true,
            promptId: null,
        });
    };

    const handleDislikeMessage = (chatId: string | number | undefined) => {
        console.log('👎 handleDislikeMessage 호출됨, chatId:', chatId);

        if (!chatId) {
            console.log('❌ chatId가 없어서 리턴');
            return;
        }

        console.log('✅ feedbackMutation.mutate 호출 시도');
        feedbackMutation.mutate({
            chatId: Number(chatId),
            like: false,
            promptId: null,
        });
    };

    const renderContent = (msg: Msg) => {
        const text = msg.content ?? '';
        if (msg.role === 'user') return <UserMessageContent text={text} />;
        const isStreamingMsg = msg.id === 'streaming-assistant';
        const duration = !isStreamingMsg ? msg.reasoningDuration : undefined;
        const sources = msg.sources || [];
        return (
            <ClientStreamdown showAvatar={true} reasoningDuration={duration} sources={sources}>
                {text}
            </ClientStreamdown>
        );
    };

    return (
        <>
            {!chats.length && !pendingUser && (
                <div className={cx('chat_null')}>
                    <h2>Welcome to the NIQ </h2>
                    <p className={cx('chat_null_description')}>{emptyRandomText}</p>
                </div>
            )}

            <div className={cx('chat_list_container')}>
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
                            if (msg.id === 'loading-indicator') {
                                return (
                                    <li key="loading" className={cx('item', 'assistant')}>
                                        <div className={cx('bubble')}>
                                            <div className={cx('content')}>
                                                <Loading size="sm" variant="default" centered={false} message={tx("답변 생성 중...", "Thinking...")} />
                                            </div>
                                        </div>
                                    </li>
                                )
                            }
                            return (
                                <li
                                key={msg.id ?? idx}
                                ref={msg.id === 'pending-user' ? pendingItemRef : null}
                                className={cx('item', isUser && 'user', !isUser && 'assistant')}
                            >
                            
                                    {(() => {
                                        if (!isUser) {
                                            
                                            return (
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
                                            );
                                        }

                                        // 사용자 아바타 표시 (UserProfileMenu와 동일 키 사용)
                                        const firstInitial = user?.name && user.name.length > 0 ? user.name[0] : 'U';

                                        return (
                                            <div className={cx('user_row')}>
                                                <div className={cx('bubble')}>
                                                    <div className={cx('content')}>{renderContent(msg)}</div>
                                                    <div className={cx('bubble_footer')}>{timeDisplay && <div className={cx('time')}>{timeDisplay}</div>}</div>
                                                </div>
                                                <div className={cx('user_avatar')}>
                                                    {initialOnly ? (
                                                        <div className={cx('avatar_initial_sm')}>{firstInitial}</div>
                                                    ) : (
                                                        <img className={cx('avatar_img_sm')} src={`/userpicture${avatarIndex}.png`} alt="me" />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </>
    );
};

export default ChatList;
