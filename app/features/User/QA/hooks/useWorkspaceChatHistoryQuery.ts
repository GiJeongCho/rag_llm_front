import { useQuery } from '@tanstack/react-query';
import api from '~/api';

type ChatHistoryResponse = { history: any[] };

const useWorkspaceChatHistoryQuery = (slug: string | undefined, threadSlug: string | undefined) => {
    //console.log("\nslug :", slug, "\nthreadSlug :", threadSlug);
    // 워크 스레드 채팅 히스토리 조회
    return useQuery({
        queryKey: ['chat-history', slug, threadSlug], // ! 이렇게 queryKey 관리하는거 잘했어요
        queryFn: async () => api.v1.getWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet(slug!, threadSlug!).then(r => r.data),
        enabled: !!slug && !!threadSlug,
          // 새 스레드로 이동할 때 이전 데이터가 비치지 않도록
    select: (data: ChatHistoryResponse) => data?.history ?? [],
    placeholderData: { history: [] },
    // 새 키는 즉시 최신을 가져오게
    staleTime: 0,
    gcTime: 1000 * 60 * 60 * 24 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: 'always',
    });
};
export default useWorkspaceChatHistoryQuery;
