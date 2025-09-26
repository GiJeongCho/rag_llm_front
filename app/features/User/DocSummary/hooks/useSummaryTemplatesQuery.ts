import { useQuery } from '@tanstack/react-query';
import api from '~/api';
import type { RoutersCommonsSummaryTemplatesTemplateListResponseType } from '~/api/api';

const useSummaryTemplatesQuery = () => {
    return useQuery({
        queryKey: ['summary-templates'],
        queryFn: async (): Promise<RoutersCommonsSummaryTemplatesTemplateListResponseType> =>
            api.v1.listSummaryTemplatesRouteV1SummaryTemplatesIsDefaultGet().then(r => r.data),
        // staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    });
};

export default useSummaryTemplatesQuery;
