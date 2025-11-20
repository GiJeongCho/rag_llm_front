import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';

type DeleteTreadParam = {
    slug: string;
    threadSlug: string;
};

const useDeleteThreadMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['delete-thread'],
        mutationFn: async ({ slug, threadSlug }: DeleteTreadParam) => {
            return api.v1.deleteWorkspaceThreadV1WorkspaceSlugThreadThreadSlugDeleteDelete(slug, threadSlug).then(r => r.data);
        },
        onSuccess: () => {
            // 워크스페이스 목록 관련 쿼리 무효화
            queryClient.invalidateQueries({ queryKey: ['workspaces-qna'] });
        },
        onError: error => {
            console.error('Error deleting thread', error);
        },
    });
};

export default useDeleteThreadMutation;
