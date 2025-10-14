import classNames from 'classnames/bind';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import ChatList from './ChatList/ChatList';
import styles from './QAThreadChat.module.scss';
import UserInput from './UserInput/UserInput';
import useChatStreamManager from './hooks/useChatStreamManager';
import useModelSelector from './hooks/useModelSelector';

const cx = classNames.bind(styles);

type WorkspaceChatMessage = {
    id?: string | number;
    chatId?: number;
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
    const modelSelector = useModelSelector(models); // ← 모델 선택 관리

    return (
        <div className={cx('thread_chats')}>
            <ChatList
                chats={chats}
                pendingUser={chatStream.pendingUser}
                streaming={chatStream.streaming}
                isStreaming={chatStream.isStreaming}
                selectedModelName={modelSelector.selectedModel?.name} //모델명 전달
            />
            <UserInput
                slug={slug}
                threadSlug={threadSlug}
                models={models}
                isStreaming={chatStream.isStreaming}
                onSendMessage={chatStream.sendMessage}
                onStopStreaming={chatStream.stopStreaming}
                modelSelector={modelSelector} //전체 모델 selector 전달
            />
        </div>
    );
};
export default QAThreadChat;
