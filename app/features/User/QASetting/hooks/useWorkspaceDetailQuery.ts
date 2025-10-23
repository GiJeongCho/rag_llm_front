import { useQuery } from '@tanstack/react-query';
import api from '~/api';

const useWorkspaceDetailQuery = (slug: string | undefined) => {
    //console.log("\nslug :", slug, "\nthreadSlug :",useWorkspaceDetailQuery threadSlug);
    // 워크 스레드 채팅 히스토리 조회
    return useQuery({
        queryKey: ['workspace-detail', slug], // ! 이렇게 queryKey 관리하는거 잘했어요
        queryFn: async () => api.v1.getWorkspaceBySlugV1WorkspaceSlugGet(slug!).then(r => r.data),
        enabled: !!slug,
        staleTime: Infinity, // 캐시 무한 유지
        gcTime: 1000 * 60 * 60 * 24 * 30, // 30일
        refetchOnWindowFocus: false, // 포커스 시 재요청 방지
        refetchOnReconnect: false, // 재연결 시 재요청 방지
        refetchOnMount: true, // 마운트 시에는 최신 데이터 가져오기
    });
};
export default useWorkspaceDetailQuery;
