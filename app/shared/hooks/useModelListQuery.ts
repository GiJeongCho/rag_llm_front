import { useQuery } from '@tanstack/react-query';
import api from '~/api';

export type ModelListItem = {
    name: string;
    // kind: 'base' | 'finetuned' | 'lora' | 'qlora';
    loaded: boolean;
    createdAt?: string;
};

export const useModelListQuery = (
    category: 'all' | 'qa' | 'doc_gen' | 'summary',
    sub_category?: 'business_trip' | 'meeting' | 'report'
) => {
    return useQuery({
        queryKey: ['admin-llm', 'model-list', category],
        queryFn: async () => {
            // 서버는 base | qa | doc_gen | summary | all 만 허용할 수 있어 세부 카테고리는 doc_gen으로 매핑
            const normalizedCategory =
                sub_category === 'business_trip' || sub_category === 'meeting' || sub_category === 'report' ? 'doc_gen' : category;

            const res = await api.v1.modelListV1AdminLlmSettingsModelListGet({ category: normalizedCategory });
            const data = res.data as any;

            let items: any[] = [];
            if (Array.isArray(data?.models)) {
                items = data.models;
            } else if (Array.isArray(data?.items)) {
                items = data.items;
            } else if (Array.isArray(data)) {
                items = data;
            }

            const mapped: ModelListItem[] = items.map((x: any) => {
                const name = x.modelName || x.name || x.id || '';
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
                // console.log('x', x);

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

                // return { name, kind, loaded, createdAt };
                return { name, loaded, createdAt };
            });

            return mapped;
        },
        staleTime: 30_000,
    });
};
