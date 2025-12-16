// app/shared/hooks/useRenameWorkspaceMutation.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';
import type { WorkspaceUpdateBodyType } from '~/api/api';

const useUpdateWorkspaceMutation = ({ slug }: { slug: string }) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['rename-workspace', slug],
        mutationFn: async (data: WorkspaceUpdateBodyType) => {
            console.log('data:', data);
            return api.v1.updateWorkspaceV1WorkspaceSlugUpdatePost(slug, data).then(r => r.data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workspaces-qna'] });
            queryClient.invalidateQueries({ queryKey: ['workspace-detail', slug] });
            alert('설정이 성공적으로 업데이트되었습니다!');
            // 👇 페이지 새로고침 추가
            window.location.reload();
        },
        onError: error => {
            console.error('Error updating workspace', error);
            alert('설정 업데이트에 실패했습니다.');
        },
    });
};

export default useUpdateWorkspaceMutation;
