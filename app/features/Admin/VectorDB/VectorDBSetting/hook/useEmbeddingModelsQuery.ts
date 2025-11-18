import { useQuery } from '@tanstack/react-query';
import api from '~/api';

// 보안 설정 및 벡터DB 저장 설정 업데이트 select option 조회회
export const useEmbeddingModelsQuery = () => {
    return useQuery({
        queryKey: ['VectorDB-embedding-models'],
        queryFn: async () => {
            const res = await api.v1.listEmbeddingModelsV1AdminVectorEmbeddingModelsGet();
            const data = res.data as any;
            let raw: any[] = [];
            if (Array.isArray(data)) {
                raw = data;
            } else if (Array.isArray(data?.models)) {
                raw = data.models;
            } else if (Array.isArray(data?.items)) {
                raw = data.items;
            } else if (Array.isArray(data?.list)) {
                raw = data.list;
            } else if (Array.isArray(data?.data)) {
                raw = data.data;
            }

            const list: string[] = raw
                .map((x: any) => (typeof x === 'string' ? x : x?.name || x?.model || x?.id || ''))
                .filter((s: string) => typeof s === 'string' && s.length > 0);

                return list;
        },
        staleTime: 5 * 60 * 1000,
    });
};
