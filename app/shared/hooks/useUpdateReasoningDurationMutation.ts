import { useMutation } from '@tanstack/react-query';
import api from '~/api';
import type { UpdateMetricsRequestType } from '~/api/api';

type UseUpdateReasoningDurationParams = {
    slug: string;
    onSuccess?: () => void;
    onError?: (error: unknown) => void;
};

const useUpdateReasoningDurationMutation = ({ slug, onSuccess, onError }: UseUpdateReasoningDurationParams) => {
    return useMutation({
        mutationKey: ['update-reasoning-duration', slug],
        mutationFn: async ({ chatId, data }: { chatId: number; data: UpdateMetricsRequestType }) => {
            if (!chatId || data.reasoningDuration <= 0) {
                throw new Error('Invalid chatId or reasoningDuration');
            }

            return api.v1.updateChatMetricsEndpointV1WorkspaceSlugChatChatIdMetricsPatch(chatId, slug, data);
        },
        onSuccess: () => {
            console.log('✅ Reasoning duration 저장 성공');
            onSuccess?.();
        },
        onError: error => {
            console.error('❌ Reasoning duration 저장 실패:', error);
            onError?.(error);
        },
    });
};

export default useUpdateReasoningDurationMutation;
