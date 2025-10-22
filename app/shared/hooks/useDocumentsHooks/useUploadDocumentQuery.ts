import { useQuery } from '@tanstack/react-query';
import api from '~/api';

export type WorkspaceDocument = {
    id?: number | string;
    name?: string;
    fileName?: string;
    title?: string;
};

const useWorkspaceDocumentsQuery = (slug?: string, enabled: boolean = true) => {
    return useQuery({
        queryKey: ['get-workspace-documents', slug],
        queryFn: async () => {
            if (!slug) {
                return [] as WorkspaceDocument[];
            }
            const res = await api.v1.listWorkspaceDocumentsV1WorkspaceSlugDocumentsGet(slug);
            return res.data.localFiles as WorkspaceDocument[];
        },
        enabled: !!slug && enabled,
        // refetch 중에도 이전 데이터를 유지하여 깜빡임 방지
        placeholderData: prev => prev ?? [],
    });
};

export default useWorkspaceDocumentsQuery;
