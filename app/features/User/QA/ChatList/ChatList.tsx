import classNames from 'classnames/bind';
import { useEffect, useRef } from 'react';
import styles from './ChatList.module.scss';
// import Markdown from "~/shared/ui/Markdown/Markdown";
// import StreamingMarkdown from "~/shared/ui/Markdown/StreamingMarkdown";
import ClientStreamdown from '~/shared/ui/Markdown/ClientStreamdown';

const cx = classNames.bind(styles);

type Msg = {
    id?: string | number;
    content?: string;
    role?: 'user' | 'assistant' | string;
    sentAt?: string;
};

//스트리밍 버블 표시 조건
type Props = {
    chats: Msg[];
    pendingUser?: string;
    streaming?: string;
    isStreaming?: boolean;
};

const ChatList = ({ chats, pendingUser, streaming, isStreaming }: Props) => {
    const listRef = useRef<HTMLUListElement | null>(null);

    console.log('🔵 ChatList rendering streaming:', streaming?.length);
    useEffect(() => {
        const el = listRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [chats?.length, pendingUser, streaming]);

    const renderContent = (msg: Msg) => {
        const text = msg.content ?? '';
        if (msg.role === 'user') return text;
        return <ClientStreamdown>{text}</ClientStreamdown>;
    };
    return (
        <>
            {!chats.length && !pendingUser && (
                <div className={cx('chat_null')}>
                    <h2>Welcome to the CoreIQ </h2>
                    <p className={cx('chat_null_description')}>준비되면 메시지를 입력해주세요.</p>
                </div>
            )}
            {(chats.length > 0 || pendingUser || isStreaming || !!streaming) && (
                <ul className={cx('chat_list')} ref={listRef}>
                    {chats.map((msg, idx) => {
                        const isUser = msg.role === 'user';
                        const timeDisplay =
                            msg.sentAt &&
                            new Date(msg.sentAt).toLocaleTimeString('ko-KR', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                            });

                        return (
                            <li key={msg.id ?? idx} className={cx('item', isUser && 'user', !isUser && 'assistant')}>
                                {!isUser && <img src="/logo.png" style={{ width: '19px' }} />}
                                <div className={cx('bubble')}>
                                    <div className={cx('content')}>{renderContent(msg)}</div>
                                    {timeDisplay && <div className={cx('time')}>{timeDisplay}</div>}
                                </div>
                            </li>
                        );
                    })}

                    {pendingUser && (
                        <li className={cx('item', 'user')}>
                            <div className={cx('bubble')}>
                                <div className={cx('content')}>{pendingUser}</div>
                            </div>
                        </li>
                    )}

                    {(isStreaming || !!streaming) && (
                        <li className={cx('item', 'assistant')}>
                            <img src="/logo.png" style={{ width: '19px' }} />
                            <div className={cx('bubble')}>
                                <div className={cx('content')}>
                                    <ClientStreamdown>{streaming || ''}</ClientStreamdown>
                                </div>
                            </div>
                        </li>
                    )}
                </ul>
            )}
        </>
    );
};

export default ChatList;
