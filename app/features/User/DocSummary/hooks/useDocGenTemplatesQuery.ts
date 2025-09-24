import { useQuery } from '@tanstack/react-query';
import api from '~/api';
import type { RoutersUsersDocGenTemplatesTemplateListResponseType } from '~/api/api';

const useDocGenTemplatesQuery = () => {
    return useQuery({
        queryKey: ['docgen-templates'],
        queryFn: async (): Promise<RoutersUsersDocGenTemplatesTemplateListResponseType> =>
            api.v1.listDocGenTemplatesRouteV1DocGenTemplatesGet().then(r => r.data),
        // staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    });
};

export default useDocGenTemplatesQuery;
