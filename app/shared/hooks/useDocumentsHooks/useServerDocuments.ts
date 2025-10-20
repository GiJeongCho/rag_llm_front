// app/shared/ui/Sidebar/components/UserSidebar/SidebarQA/QAUploadDocumentsModal/hooks/useServerDocuments.ts
import { useQueryClient } from '@tanstack/react-query';
import useDeleteUserDocumentsMutation from '~/shared/hooks/useDocumentsHooks/useDeleteUserDocumentsMutation';
import useWorkspaceDocumentsQuery from '~/shared/hooks/useDocumentsHooks/useUploadedDocumentsQuery';
import type { ServerDocument } from '~/shared/ui/DocumentUpload/UploadList/UploadList';

export const useServerDocuments = (workspaceSlug?: string, enabled?: boolean) => {
    const queryClient = useQueryClient();
    const { data: documents = [] } = useWorkspaceDocumentsQuery(workspaceSlug, !!enabled);
    const deleteMutation = useDeleteUserDocumentsMutation();

    const removeServerDocument = (id: string) => {
        if (!workspaceSlug) return;
        if (!id) return;

        deleteMutation.mutate(
            {
                docIds: [id],
                workspaceSlug,
            },
            {
                onSuccess: () => {
                    console.log('success Delete Server Document\n', workspaceSlug);
                    queryClient.invalidateQueries({
                        queryKey: ['get-workspace-documents', workspaceSlug],
                    });
                },
            }
        );
    };

    return {
        documents: documents as ServerDocument[],
        removeServerDocument,
        isDeleting: deleteMutation.isPending,
    };
};
