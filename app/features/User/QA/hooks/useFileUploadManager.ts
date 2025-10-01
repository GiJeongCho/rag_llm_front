import { useRef, useState } from 'react';
import useFileUploadMutation from './useFileUploadMutation';

/**
 * 🎯 파일 업로드 관련 상태 분리
 */
const useFileUploadManager = () => {
    const [uploadedNames, setUploadedNames] = useState<string[]>([]);
    const [fileUploadKey, setFileUploadKey] = useState(0);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const upload = useFileUploadMutation({ defaultWorkspaces: null });

    const resetFiles = () => {
        setUploadedNames([]);
        setFileUploadKey(k => k + 1);
    };

    const getAttachments = () => {
        if (uploadedNames.length === 0) return undefined;

        return uploadedNames.map(n => ({
            name: n,
            mime: 'application/pdf,',
            contentString: n,
        }));
    };

    return {
        uploadedNames,
        setUploadedNames,
        fileUploadKey,
        fileInputRef,
        upload,
        resetFiles,
        getAttachments,
    };
};
export default useFileUploadManager;
