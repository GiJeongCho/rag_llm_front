import { useQuery } from '@tanstack/react-query';
import api from '~/api';
import type { RoutersPromptTemplateDocGenTemplatesTemplateListResponseType } from '~/api/api';

const useDocGenTemplatesQuery = () => {
    return useQuery({
        queryKey: ['docgen-templates'],
        queryFn: async (): Promise<RoutersPromptTemplateDocGenTemplatesTemplateListResponseType> =>
            api.v1.listDocGenTemplatesRouteV1DocGenTemplatesIsDefaultGet().then(r => r.data),
        staleTime: 10 * 60 * 1000, // ✅ 10분간 fresh 상태 유지
        gcTime: 15 * 60 * 1000, // ✅ 15분간 메모리 유지
    });
};

export default useDocGenTemplatesQuery;
