import { useMutation, type UseMutationOptions } from '@tanstack/react-query';
import api from '~/api';
import type { BodyUploadEndpointV1DocumentUploadPostType } from '~/api/api';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};
export type FileUploadVariables = {
    files: File[];
    workspaces?: string[] | null;
};
export type UseFileUploadMutationOptions = {
    defaultWorkspaces?: string[] | null;
};

export type FileUploadError = {
    filename: string;
    error: string;
};
export type FileUploadResponse = {
    success?: boolean;
    error?: FileUploadError[] | string | null;
    documents?: Array<{
        docId?: string;
        title?: string;
        location?: string;
        chunkSource?: string;
        url?: string;
    }>;
    _uploadedMime?: string;
    _uploadedSize?: number;
};

const useFileUploadMutation = (
    options?: UseFileUploadMutationOptions,
    mutationOptions?: UseMutationOptions<FileUploadResponse, Error, FileUploadVariables & { _fileMime?: string }>
) => {
    const defaultWorkspaces = options?.defaultWorkspaces || null;
    const keyWorkspaces = Array.isArray(defaultWorkspaces) ? defaultWorkspaces.join(',') : null;

    return useMutation({
        mutationKey: ['document-upload', keyWorkspaces],
        mutationFn: async (variables: FileUploadVariables & { _fileMime?: string }) => {
            const addToWorkspacesSource = Array.isArray(variables.workspaces) ? variables.workspaces : defaultWorkspaces;

            const filesToSend = Array.isArray(variables.files) ? variables.files : [];
            if (filesToSend.length === 0) {
                throw new Error('No files provided');
            }
            // 🎯 개별 파일 크기 검증
            for (const file of filesToSend) {
                console.log('📊 [Mutation] 파일 크기 체크:', {
                    name: file.name,
                    size: formatFileSize(file.size),
                    max: formatFileSize(MAX_FILE_SIZE),
                    valid: file.size <= MAX_FILE_SIZE,
                });
                if (file.size > MAX_FILE_SIZE) {
                    throw new Error(
                        `파일 "${file.name}"의 크기가 ${formatFileSize(MAX_FILE_SIZE)}를 초과합니다.\n(파일 크기: ${formatFileSize(
                            file.size
                        )})`
                    );
                }
            }

            const body: BodyUploadEndpointV1DocumentUploadPostType = {
                files: filesToSend,
                addToWorkspaces:
                    Array.isArray(addToWorkspacesSource) && addToWorkspacesSource.length > 0 ? addToWorkspacesSource.join(',') : null,
            };

            const response = await api.v1.uploadEndpointV1DocumentUploadPost(body);
            console.log('✅ [Mutation] API 응답 성공:', response.data);
            // 🎯 응답에 mime 추가
            return {
                ...response.data,
                _uploadedMime: variables._fileMime || filesToSend[0]?.type || 'application/octet-stream',
                _uploadedSize: filesToSend[0]?.size || 0,
            };
        },
        ...mutationOptions,
    });
};

export default useFileUploadMutation;
