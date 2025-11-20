import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';
import type { NewWorkspaceThreadRequestType } from '~/api/api';

type CreateThreadParams = {
    slug: string;
    name: string;
};

export const useNewThreadMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ slug, name }: CreateThreadParams) => {
            const data: NewWorkspaceThreadRequestType = { name };
            const response = await api.v1.createNewWorkspaceThreadV1WorkspaceSlugNewThreadPost(slug, data);
            return response.data;
        },
        onSuccess: () => {
            // 워크스페이스 목록 다시 불러오기
            queryClient.invalidateQueries({ queryKey: ['workspaces-qna'] });
        },
    });
};

export default useNewThreadMutation;
