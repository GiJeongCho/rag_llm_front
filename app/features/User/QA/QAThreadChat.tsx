import classNames from 'classnames/bind';
import { useEffect, useRef, useState } from 'react';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import ChatList from './ChatList/ChatList';
import styles from './QAThreadChat.module.scss';
import UserInput from './UserInput/UserInput';

const cx = classNames.bind(styles);

type WorkspaceChatMessage = {
    id?: string | number;
    content?: string;
    role?: 'user' | 'assistant' | string;
    sentAt?: string;
};

type ChatProps = {
    chats: WorkspaceChatMessage[];
    slug: string;
    threadSlug: string;
    models: ModelListItem[];
};

const QAThreadChat = ({ chats, slug, threadSlug, models = [] }: ChatProps) => {
    const [streaming, setStreaming] = useState<string>('');
    const [pendingUser, setPendingUser] = useState<string>('');
    const listRef = useRef<HTMLUListElement | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);

    useEffect(() => {
        const el = listRef.current; // 리스트 엘리먼트
        if (el) el.scrollTop = el.scrollHeight;
    }, [chats?.length, pendingUser, streaming]);

    return (
        <div className={cx('thread_chats')}>
            <ChatList chats={chats} pendingUser={pendingUser} streaming={streaming} isStreaming={isStreaming} />
            <UserInput
                slug={slug}
                threadSlug={threadSlug}
                models={models}
                onStart={() => setIsStreaming(true)}
                // onChunk={(t) => setStreaming((p) => p + t)} // LLM 스트리밍 누적
                onChunk={t => {
                    const stitch = (prev: string, next: string) => {
                        if (!prev) return next;
                        const a = prev.slice(-1),
                            b = next[0] ?? '';
                        if (/\S/.test(a) && /\S/.test(b)) return prev + ' ' + next;
                        return prev + next;
                    };
                    setStreaming(p => stitch(p, t));
                }}
                onSend={msg => setPendingUser(msg)} // 전송 즉시 유저 버블
                onDone={() => {
                    setStreaming('');
                    setPendingUser('');
                    setIsStreaming(false);
                }} // 완료 시 임시 버블 정리
                onError={() => {
                    setStreaming('');
                    setPendingUser('');
                    setIsStreaming(false);
                }} // 에러 시 정리
            />
        </div>
    );
};
export default QAThreadChat;
