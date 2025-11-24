import { useQuery } from '@tanstack/react-query';
import api from '~/api';
import type { RoutersPromptTemplateSummaryTemplatesTemplateListResponseType } from '~/api/api';

const useSummaryTemplatesQuery = () => {
    return useQuery({
        queryKey: ['summary-templates'],
        queryFn: async (): Promise<RoutersPromptTemplateSummaryTemplatesTemplateListResponseType> =>
            api.v1.listSummaryTemplatesRouteV1SummaryTemplatesIsDefaultGet().then(r => r.data),
        staleTime: 10 * 60 * 1000, //  10분간 fresh 상태 유지
        gcTime: 15 * 60 * 1000, //  15분간 메모리 유지
    });
};

export default useSummaryTemplatesQuery;
