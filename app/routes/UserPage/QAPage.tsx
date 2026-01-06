import classNamesBind from 'classnames/bind';
import { useParams } from 'react-router';
import ChatList from '~/features/User/QA/ChatList/ChatList';
import UserInput from '~/features/User/QA/UserInput/UserInput';
import useChatStreamManager from '~/features/User/QA/hooks/useChatStreamManager';
import useWorkspaceChatHistoryQuery from '~/features/User/QA/hooks/useWorkspaceChatHistoryQuery';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './QAPage.module.scss';

const cx = classNamesBind.bind(styles);

const QAPage = () => {
    const { slug, threadSlug } = useParams();
    const { data: chats = [], isLoading: isLoadingChat, isError: isErrorChat } =
    useWorkspaceChatHistoryQuery(slug, threadSlug);

    // ✅ 모든 Hook을 조건문 이전에 호출
    const chatStream = useChatStreamManager({ slug, threadSlug });

    // 파라미터 가드
    if (!slug || !threadSlug) {
        console.log('파라미터가 없어서 함수 종료됨');
        return null;
    }

    // 로딩 처리
    if (isLoadingChat) {
        return <Loading size="lg" variant="gradient_circle" className="fullpage" />;
    }

    //TODO 에러케이스도 BE에서 내려주는 약속된 에러코드에 따라 서로다른 에러화면을 보여줄수있는 컴포넌트로 분리하면 좋다
    // if (isError)
    //     return <div style={{ padding: 16 }}>채팅을 불러오지 못했습니다.</div>;

    // const chats = chatData?.history || []; //TODO 이건 api만든사람이 응답 타입을 정의해줘야한다. 지금 any다. any쓰지마세요

    // console.log("chats", chats);
    return (
        <div className={cx('thread_chats')} data-scroll-container>
            <ChatList
                chats={chats}
                pendingUser={chatStream.pendingUser}
                streaming={chatStream.streaming}
                isStreaming={chatStream.isStreaming}
                streamingSources={chatStream.sources}
            />
            <UserInput
                isStreaming={chatStream.isStreaming}
                onSendMessage={chatStream.sendMessage}
                onStopStreaming={chatStream.stopStreaming}
                showIntroShadow={chats.length === 0 && !chatStream.pendingUser && !chatStream.isStreaming}
            />
        </div>
    );
};

export default QAPage;
