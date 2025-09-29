import { useParams } from 'react-router';
import QAThreadChats from '~/features/User/QA/QAThreadChat';
import useWorkspaceChatQuery from '~/features/User/QA/hooks/useWorkspaceChatQuery';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';

import Loading from '~/shared/ui/Loading/Loading';

const QAPage = () => {
    const { slug, threadSlug } = useParams();
    const { data: chatData, isLoading: isLoadingChat, isError: isErrorChat } = useWorkspaceChatQuery(slug, threadSlug);
    const { data: modelsData, isLoading: isLoadingModels, isError: isErrorModels } = useModelListQuery('qa');
    const loadedModels = modelsData?.filter(model => model.loaded) || []; // 로드된 모델만 필터링

    if (!slug || !threadSlug) {
        console.log('파라미터가 없어서 함수 종료됨');
        return; // 여기서 함수가 종료되면 useWorkspaceChatQuery가 호출되지 않음
    }
    // return <div style={{padding: 16}}>유효하지않은 경로로 접근하였습니다.</div>;
    //TODO 위의 케이스에 대해서는 이미 routes.ts에서 유효하지 않은 경로에 대한 에러페이지를 노출시켰다. 그냥 함수를 종료하면 된다

    //TODO 위에서 null처리를 완료했는데 as string과 같은 불필요한 타입 강제를 할 필요가 없다

    //TODO 이런 로딩UI도 컴포넌트를 분리하라, 공통으로 쓸수있다
    if (isLoadingChat)
        return (
            <Loading
                size="lg"
                variant="gradient_circle" // 또는 "gradient_circle", "default"
                className="fullpage"
            />
        );

    //TODO 에러케이스도 BE에서 내려주는 약속된 에러코드에 따라 서로다른 에러화면을 보여줄수있는 컴포넌트로 분리하면 좋다
    // if (isError)
    //     return <div style={{ padding: 16 }}>채팅을 불러오지 못했습니다.</div>;

    const chats = chatData?.history || []; //TODO 이건 api만든사람이 응답 타입을 정의해줘야한다. 지금 any다. any쓰지마세요

    // console.log("chats", chats);
    return <QAThreadChats chats={chats} slug={slug} threadSlug={threadSlug} models={loadedModels} />;
};

export default QAPage;
