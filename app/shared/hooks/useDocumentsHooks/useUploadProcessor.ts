// app/shared/ui/Sidebar/components/UserSidebar/SidebarQA/QAUploadDocumentsModal/hooks/useUploadProcessor.ts
import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import useFileUploadMutation from '~/shared/hooks/useDocumentsHooks/useFileUploadMutation';
import type { UploadItem } from '~/shared/ui/DocumentUpload/UploadList/UploadList';

export const useUploadProcessor = (workspaceSlug?: string, enabled?: boolean) => {
    const [items, setItems] = useState<UploadItem[]>([]);
    const queryClient = useQueryClient();

    // console.log('items', items);
    // console.log('workspaceSlug', workspaceSlug);
    // console.log('enabled', enabled);

    const mutation = useFileUploadMutation(
        useMemo(() => {
            if (workspaceSlug) return { defaultWorkspaces: [workspaceSlug] };
            return { defaultWorkspaces: null };
        }, [workspaceSlug])
    );

    const processFiles = (files: File[]) => {
        if (!enabled) return;
        if (!files || files.length === 0) return;

        const next: UploadItem[] = [];
        let i = 0;
        while (i < files.length) {
            const f = files[i];
            if (f) {
                next.push({
                    id: `${Date.now()}_${i}_${f.name}`,
                    file: f,
                    name: f.name,
                    status: 'ready',
                });
            }
            i = i + 1;
        }

        setItems(prev => {
            const base = prev.filter(p => p.status !== 'success');
            return base.concat(next);
        });

        const targetIds = new Set(next.map(n => n.id));

        setItems(prev => prev.map(p => (targetIds.has(p.id) ? { ...p, status: 'uploading' } : p)));

        mutation.mutate(
            { files: next.map(n => n.file) },
            {
                onSuccess: (response) => {
                    // 부분 성공 처리
                    if (Array.isArray(response.error) && response.error.length > 0) {
                        // 에러가 있는 파일들
                        const errorMap = new Map(
                            response.error.map(e => [e.filename, e.error])
                        );
                        
                        setItems(prev => prev.map(p => {
                            if (!targetIds.has(p.id)) return p;
                            const errorMsg = errorMap.get(p.name);
                            if (errorMsg) {
                                return { ...p, status: 'error', errorMessage: errorMsg };
                            }
                            return { ...p, status: 'success' };
                        }));
                    } else {
                        // 전체 성공
                        setItems(prev => 
                            prev.map(p => targetIds.has(p.id) ? { ...p, status: 'success' } : p)
                        );
                    }
                    
                    if (workspaceSlug) {
                        queryClient.invalidateQueries({
                            queryKey: ['get-workspace-documents', workspaceSlug],
                        });
                    }
                },
                onError: (error) => {
                    // 전체 실패
                    const errorMsg = error.message || '업로드 중 오류가 발생했습니다';
                    console.error('🔴 [useUploadProcessor] 업로드 오류:', error);
                    // 🎯 사용자에게 alert 표시
                    alert(errorMsg);
                    
                    setItems(prev => 
                        prev.map(p => targetIds.has(p.id) 
                            ? { ...p, status: 'error', errorMessage: errorMsg } 
                            : p
                        )
                    );
                },
            }
        );
    };

    const removeItem = (id: string) => {
        setItems(prev => prev.filter(p => p.id !== id));
    };

    const reset = () => {
        setItems([]);
    };

    const isUploading = mutation.isPending || items.some(it => it.status === 'uploading');

    return {
        items,
        isUploading,
        processFiles,
        removeItem,
        reset,
    };
};
