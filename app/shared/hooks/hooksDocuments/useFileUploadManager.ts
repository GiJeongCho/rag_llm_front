import { useCallback, useRef, useState } from 'react';
import useFileUploadMutation from './useFileUploadMutation';

// 🎯 검증 상수
const MAX_TOTAL_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILE_COUNT = 10;

type UploadedFile = {
    title: string; // 화면 표시용    : "20250925_회의록.pdf"
    name: string; // 백엔드 식별자   : "20250925_회의록.pdf-xxx.json"
    location: string; // 파일경로       : "documents-info/20250925_회의록.pdf-xxx.json"
    mime: string; // 파일 타입      : "application/pdf" or "image/jpeg"
    size?: number; // 파일 크기      : bytes (optional)
};

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * 🎯 파일 업로드 관련 상태 및 전체 파일 검증 로직
 */
const useFileUploadManager = () => {
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [fileUploadKey, setFileUploadKey] = useState(0);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const upload = useFileUploadMutation({ defaultWorkspaces: null });

    // 🎯 현재 업로드된 파일 통계
    const getCurrentStats = () => {
        const count = uploadedFiles.length;
        const totalSize = uploadedFiles.reduce((sum, f) => sum + (f.size || 0), 0);
        return { count, totalSize };
    };

    // 🎯 파일 검증 (useCallback으로 메모이제이션)
    const validateFiles = useCallback(
        (files: File[]): { valid: boolean; message?: string } => {
            const { count: currentCount, totalSize: currentTotalSize } = getCurrentStats();

            console.log('🔍 [Validation] 현재 상태:', {
                currentCount,
                currentTotalSize: formatFileSize(currentTotalSize),
                newFilesCount: files.length,
                newFilesSize: formatFileSize(files.reduce((sum, f) => sum + f.size, 0)),
            });

            // 1. 파일 개수 체크
            const totalCount = currentCount + files.length;
            if (totalCount > MAX_FILE_COUNT) {
                return {
                    valid: false,
                    message: `최대 ${MAX_FILE_COUNT}개의 파일만 업로드할 수 있습니다.\n(현재 ${currentCount}개, 선택 ${files.length}개)`,
                };
            }

            // 2. 전체 크기 체크
            const newFilesSize = files.reduce((sum, f) => sum + f.size, 0);
            const totalSize = currentTotalSize + newFilesSize;
            if (totalSize > MAX_TOTAL_SIZE) {
                return {
                    valid: false,
                    message: `전체 파일 크기는 최대 ${formatFileSize(MAX_TOTAL_SIZE)}까지 업로드 가능합니다.\n(현재 ${formatFileSize(
                        currentTotalSize
                    )} + 선택 ${formatFileSize(newFilesSize)} = ${formatFileSize(totalSize)})`,
                };
            }

            console.log('✅ [Validation] 검증 통과');
            return { valid: true };
        },
        [uploadedFiles]
    );

    // 🎯 파일 업데이트 wrapper 함수 (useCallback으로 메모이제이션)
    const handleFilesChange = useCallback((files: UploadedFile[]) => {
        console.log('📝 [FileManager] 파일 상태 업데이트:', files);
        setUploadedFiles(files);
    }, []);

    const resetFiles = () => {
        console.log('🗑️ [FileManager] 파일 초기화');
        setUploadedFiles([]);
        setFileUploadKey(k => k + 1);
    };

    const getAttachments = () => {
        if (uploadedFiles.length === 0) return undefined;

        return uploadedFiles.map(f => ({
            name: f.title,
            mime: f.mime,
            contentString: f.location,
        }));
    };

    return {
        uploadedFiles,
        fileUploadKey,
        fileInputRef,
        upload,
        resetFiles,
        getAttachments,
        validateFiles,
        getCurrentStats,
        handleFilesChange, // 🎯 wrapper 함수 제공
    };
};

export default useFileUploadManager;
