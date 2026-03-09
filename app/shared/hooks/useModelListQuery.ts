import { useQuery } from '@tanstack/react-query';
import api from '~/api';

export type ModelListItem = {
    // kind: 'base' | 'finetuned' | 'lora' | 'qlora';
    id: number;
    provider: string;
    name: string;
    loaded: boolean;
    isFineTuned?: boolean;
    createdAt?: string;
};

export const useModelListQuery = (
    category: 'all' | 'base' | 'qna' | 'doc_gen' | 'summary',
    subcategory?: 'business_trip' | 'meeting' | 'report',
    provider?: 'openai' | 'anthropic' | 'gemini' | 'huggingface' 
) => {
    return useQuery({
        queryKey: ['admin-llm', 'model-list', category, subcategory ?? null],
        meta: {
            suppressGlobalLoading: true,
        },
        queryFn: async () => {
            // 서버는 base | qna | doc_gen | summary | all 만 허용할 수 있어 세부 카테고리는 doc_gen으로 매핑
            const normalizedCategory =
                subcategory === 'business_trip' || subcategory === 'meeting' || subcategory === 'report' ? 'doc_gen' : category;

            const res = await api.v1.modelListV1AdminLlmSettingsModelListGet({ category: normalizedCategory, subcategory, provider });
            const data = res.data as any;

            let items: any[] = [];
            if (Array.isArray(data?.models)) {
                items = data.models;
            } else if (Array.isArray(data?.items)) {
                items = data.items;
            } else if (Array.isArray(data)) {
                items = data;
            }

            const mapped: ModelListItem[] = items.map((x: any, index: number) => {
                const id = x.id || index;
                const provider = x.provider || '';
                const name = x.name || '';

                let loaded = false;
                if (typeof x.loaded === 'boolean') {
                    loaded = x.loaded;
                } else if (typeof x.isLoaded === 'boolean') {
                    loaded = x.isLoaded;
                } else if (typeof x.active === 'boolean') {
                    // 일부 백엔드는 active로 로드 상태를 제공
                    loaded = x.active;
                } else if (typeof x.status === 'string') {
                    const s = String(x.status).toLowerCase();
                    if (s.indexOf('load') >= 0 && s.indexOf('un') === -1) {
                        loaded = true;
                    }
                }

                // TODO : 현재 API에는 튜닝 'type'을 가져오는 인자가 없습니다.

                // let kind: 'base' | 'finetuned' | 'lora' | 'qlora' = 'base';
                // if (x.type === 'base' || x.isBase === true) {
                //     kind = 'base';
                // } else if (x.type === 'finetuned' || x.isFineTuned === true) {
                //     kind = 'finetuned';
                // } else if (x.type === 'lora') {
                //     kind = 'lora';
                // } else if (x.type === 'qlora') {
                //     kind = 'qlora';
                // }

                const createdAt = x.createdAt || x.created_at || x.date || undefined;
                const isFineTuned = typeof x.isFineTuned === 'boolean' ? x.isFineTuned : (x.type === 'finetuned' ? true : undefined);

                // return { name, kind, loaded, createdAt };
                return { id, provider, name, loaded, isFineTuned, createdAt };
            });

            return mapped;
        },
        staleTime: 30_000,
        refetchInterval: 1200000, // 20분마다 모델 상태 폴링
        refetchIntervalInBackground: true, // 백그라운드에서도 폴링 유지
    });
};
