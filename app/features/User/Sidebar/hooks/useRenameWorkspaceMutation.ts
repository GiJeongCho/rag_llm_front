// app/shared/hooks/useRenameWorkspaceMutation.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';

type Payload = { slug: string; name: string };

const useRenameWorkspaceMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['rename-workspace'],
        mutationFn: async ({ slug, name }: Payload) => {
            // 새로운 name-update API 사용
            return api.v1.updateWorkspaceNameV1WorkspaceSlugNameUpdatePost(slug, { name }).then(r => r.data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workspaces-qna'] });
        },
        onError: error => {
            console.error('Error renaming workspace', error);
        },
    });
};

export default useRenameWorkspaceMutation;
