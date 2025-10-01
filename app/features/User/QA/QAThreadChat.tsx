import classNames from 'classnames/bind';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import ChatList from './ChatList/ChatList';
import styles from './QAThreadChat.module.scss';
import UserInput from './UserInput/UserInput';
import useChatStreamManager from './hooks/useChatStreamManager';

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
    // 🎯 스트림 관련 모든 로직이 한 줄로!
    const chatStream = useChatStreamManager({ slug, threadSlug });

    return (
        <div className={cx('thread_chats')}>
            <ChatList chats={chats} pendingUser={chatStream.pendingUser} streaming={chatStream.streaming} isStreaming={chatStream.isStreaming} />
            <UserInput
                slug={slug}
                threadSlug={threadSlug}
                models={models}
                isStreaming={chatStream.isStreaming}
                onSendMessage={chatStream.sendMessage}
                onStopStreaming={chatStream.stopStreaming}
            />
        </div>
    );
};
export default QAThreadChat;
