import { useQuery } from '@tanstack/react-query';
import api from '~/api';

const useWorkspaceChatHistoryQuery = (slug: string | undefined, threadSlug: string | undefined) => {
    //console.log("\nslug :", slug, "\nthreadSlug :", threadSlug);
    // 워크 스레드 채팅 히스토리 조회
    return useQuery({
        queryKey: ['chat-history', slug, threadSlug], // ! 이렇게 queryKey 관리하는거 잘했어요
        queryFn: async () => api.v1.getWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet(slug!, threadSlug!).then(r => r.data),
        enabled: !!slug && !!threadSlug,
        staleTime: Infinity, // 캐시 무한 유지
        gcTime: 1000 * 60 * 60 * 24 * 30, // 30일
        refetchOnWindowFocus: false, // 포커스 시 재요청 방지
        refetchOnReconnect: false, // 재연결 시 재요청 방지
        refetchOnMount: true, // 마운트 시에는 최신 데이터 가져오기
    });
};
export default useWorkspaceChatHistoryQuery;
