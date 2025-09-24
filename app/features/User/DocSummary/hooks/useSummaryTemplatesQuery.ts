import { useQuery } from '@tanstack/react-query';
import api from '~/api';
import type { RoutersUsersSummaryTemplatesTemplateListResponseType } from '~/api/api';

const useSummaryTemplatesQuery = () => {
    return useQuery({
        queryKey: ['summary-templates'],
        queryFn: async (): Promise<RoutersUsersSummaryTemplatesTemplateListResponseType> =>
            api.v1.listSummaryTemplatesRouteV1SummaryTemplatesGet().then(r => r.data),
        // staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    });
};

export default useSummaryTemplatesQuery;
