import { useState } from 'react';
import { useNavigate } from 'react-router';
import useDeleteThreadMutation from '~/shared/ui/Sidebar/UserSidebar/hooks/useDeleteThreadMutation';
import useDeleteWorkspaceMutation from '~/shared/ui/Sidebar/UserSidebar/hooks/useDeleteWorkspaceMutation';

type DeleteTarget = {
    type: 'workspace' | 'thread';
    workspaceSlug: string;
    threadSlug?: string;
};

export const useDeleteManager = () => {
    const navigate = useNavigate();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

    const deleteWorkspaceMutation = useDeleteWorkspaceMutation();
    const deleteThreadMutation = useDeleteThreadMutation();

    const requestDelete = (type: 'workspace' | 'thread', workspaceSlug: string, threadSlug?: string) => {
        setDeleteTarget({ type, workspaceSlug, threadSlug });
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;

        if (deleteTarget.type === 'workspace') {
            deleteWorkspaceMutation.mutate(deleteTarget.workspaceSlug, {
                onSuccess: () => {
                    console.log('[Delete] workspace deleted', deleteTarget.workspaceSlug);
                    setIsDeleteModalOpen(false);
                    setDeleteTarget(null);
                    navigate('/');
                },
                onError: error => {
                    console.error('[Delete] workspace error', error);
                    alert('삭제 중 오류가 발생했습니다.');
                },
            });
        } else if (deleteTarget.type === 'thread' && deleteTarget.threadSlug) {
            deleteThreadMutation.mutate(
                { slug: deleteTarget.workspaceSlug, threadSlug: deleteTarget.threadSlug },
                {
                    onSuccess: () => {
                        console.log('[Delete] thread deleted', deleteTarget.threadSlug);
                        setIsDeleteModalOpen(false);
                        setDeleteTarget(null);
                        navigate('/');
                    },
                    onError: error => {
                        console.error('[Delete] thread error', error);
                        alert('삭제 중 오류가 발생했습니다.');
                    },
                }
            );
        }
    };

    const cancelDelete = () => {
        setIsDeleteModalOpen(false);
        setDeleteTarget(null);
    };

    return {
        isDeleteModalOpen,
        deleteTarget,
        requestDelete,
        confirmDelete,
        cancelDelete,
        isPending: deleteWorkspaceMutation.isPending || deleteThreadMutation.isPending,
    };
};
