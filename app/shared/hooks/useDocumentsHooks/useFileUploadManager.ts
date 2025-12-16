import { useCallback, useRef, useState } from 'react';
import useFileUploadMutation from './useFileUploadMutation';
import { MAX_TOTAL_SIZE, MAX_FILE_COUNT, formatFileSize} from '~/shared/lib/fileUploadConstants';


type UploadedFile = {
    docId?: string;
    title: string; // 화면 표시용    : "20250925_회의록.pdf"
    location: string; //        : "documents-info/20250925_회의록.pdf-xxx.json"
    mime: string; // 파일 타입      : "application/pdf" or "image/jpeg"
    size?: number; // 파일 크기      : bytes (optional)
};

/**
 * 🎯 파일 업로드 관련 상태 및 전체 파일 검증 로직
 */
const useFileUploadManager = () => {
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [fileUploadKey, setFileUploadKey] = useState(0);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const upload = useFileUploadMutation(
        { defaultWorkspaces: null },
        {
            // ✅ mutation 성공 시 바로 상태 업데이트
            onSuccess: data => {
                const docs = Array.isArray(data?.documents) ? data.documents : [];
                const uploadedMime = data?._uploadedMime || 'application/octet-stream';
                const uploadedSize = data?._uploadedSize;

                const newFiles = docs.map((doc: any) => ({
                    docId: doc?.docId,
                    title: doc?.title || doc?.chunkSource || doc?.name || '문서',
                    location: doc?.location || doc?.name,
                    mime: uploadedMime,
                    size: uploadedSize,
                }));

                console.log('✅ [FileManager] 파일 추가:', newFiles);
                setUploadedFiles(prev => [...prev, ...newFiles]);
            },
        }
    );

    const validateFiles = useCallback(
        (files: File[]): { valid: boolean; message?: string } => {
            const currentCount = uploadedFiles.length;
            const currentTotalSize = uploadedFiles.reduce((sum, f) => sum + (f.size || 0), 0);

            console.log('🔍 [Validation] 현재 상태:', {
                currentCount,
                currentTotalSize: formatFileSize(currentTotalSize),
                newFilesCount: files.length,
            });

            // 파일 개수 체크
            if (currentCount + files.length > MAX_FILE_COUNT) {
                return {
                    valid: false,
                    message: `최대 ${MAX_FILE_COUNT}개의 파일만 업로드할 수 있습니다.`,
                };
            }

            // 전체 크기 체크
            const newFilesSize = files.reduce((sum, f) => sum + f.size, 0);
            if (currentTotalSize + newFilesSize > MAX_TOTAL_SIZE) {
                return {
                    valid: false,
                    message: `전체 파일 크기는 최대 ${formatFileSize(MAX_TOTAL_SIZE)}까지 가능합니다.`,
                };
            }

            return { valid: true };
        },
        [uploadedFiles]
    );

    const removeFile = useCallback((name: string, mime: string) => {
        console.log('🗑️ [FileManager] 파일 제거:',  name, mime);
        setUploadedFiles(prev => prev.filter(f => !(f.title === name && f.mime === mime)));
    }, []);

    const resetFiles = useCallback(() => {
        console.log('🗑️ [FileManager] 전체 초기화');
        setUploadedFiles([]);
        setFileUploadKey(k => k + 1);
    }, []);

    const getAttachments = useCallback(() => {
        if (uploadedFiles.length === 0) return undefined;
        return uploadedFiles.map(f => ({
            name: f.title,
            mime: f.mime,
            // 이미지가 아닐 경우 contentString을 빈 값으로 설정
            contentString: f.mime.startsWith('image/') ? f.location : '',
            docId: f.docId,
        }));
    }, [uploadedFiles]);

    return {
        uploadedFiles, 
        fileUploadKey,
        fileInputRef,
        upload,
        validateFiles,
        removeFile,
        resetFiles,
        getAttachments,
    };
};

export default useFileUploadManager;
