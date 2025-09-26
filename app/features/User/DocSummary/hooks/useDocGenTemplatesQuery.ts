import { useQuery } from '@tanstack/react-query';
import api from '~/api';
import type { RoutersCommonsDocGenTemplatesTemplateListResponseType } from '~/api/api';

const useDocGenTemplatesQuery = () => {
    return useQuery({
        queryKey: ['docgen-templates'],
        queryFn: async (): Promise<RoutersCommonsDocGenTemplatesTemplateListResponseType> =>
            api.v1.listDocGenTemplatesRouteV1DocGenTemplatesIsDefaultGet().then(r => r.data),
        // staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    });
};

export default useDocGenTemplatesQuery;
