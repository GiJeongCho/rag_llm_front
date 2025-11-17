import { useMutation } from '@tanstack/react-query';
import api from '~/api';
import type { ChatFeedbackRequestType } from '~/api/api';

type UseChatFeedbackMutationParams = {
    category?: 'qna' | 'doc_gen' | 'summary';
    subcategory?: string | null;
    slug: string;
    onSuccess?: () => void;
    onError?: (error: unknown) => void;
};

const useChatFeedbackMutation = ({ category = 'qna', subcategory, slug, onSuccess, onError }: UseChatFeedbackMutationParams) => {
    return useMutation({
        mutationKey: ['chat-feedback', category],
        mutationFn: async (data: ChatFeedbackRequestType) => {
            const response = await api.v1.saveFeedbackEndpointV1WorkspaceSlugChatFeedbackPost(
                slug,
                {
                    category,
                    subcategory,
                },
                data
            );
            return response.data;
        },
        onSuccess: () => {
            onSuccess?.();
            console.log('피드백 저장 성공');
        },
        onError: error => {
            console.error('피드백 저장 실패:', error);
            onError?.(error);
        },
    });
};

export default useChatFeedbackMutation;
