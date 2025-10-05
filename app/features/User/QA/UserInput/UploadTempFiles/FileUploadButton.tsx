import classNames from 'classnames/bind';
import styles from './FileUploadButton.module.scss';
const cx = classNames.bind(styles);

const FileUploadButton = ({ 
    stream, 
    fileInputRef, 
    upload,
    validateFiles,
}: { 
    stream?: any; 
    fileInputRef: any; 
    upload: any;
    validateFiles: (files: File[]) => { valid: boolean; message?: string };
}) => {
    // 파일 첨부 버튼 클릭
    const handleAttachClick = () => {
        if (upload.isPending || stream?.isPending) return;
        const el = fileInputRef.current;
        if (el) el.click();
    };

    // 파일 선택 처리
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputEl = e.currentTarget;
        const list = inputEl.files;
        if (!list || list.length === 0) return;
        const files = Array.from(list);
        inputEl.value = '';

        // 🎯 전체 파일 검증 (개수, 총 크기)
        const validation = validateFiles(files);
        if (!validation.valid) {
            alert(validation.message);
            return;
        }

        // 🎯 개별 업로드 (mutation에서 개별 파일 크기 검증)
        for (const f of files) {
            try {
                await upload.mutateAsync({ 
                    files: [f],
                    _fileMime: f.type,
                });
            } catch (error) {
                // mutation에서 throw한 에러 처리
                if (error instanceof Error) {
                    alert(error.message);
                }
                break; // 에러 발생 시 나머지 파일 업로드 중단
            }
        }
    };

    return (
        <>
            <button
                type="button"
                aria-label="파일 첨부"
                className={cx('icon_button', 'attach')}
                disabled={stream?.isPending || upload.isPending}
                onClick={handleAttachClick}>
                <span className={cx('icon', 'file_upload')} />
            </button>
            <input ref={fileInputRef} type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
        </>
    );
};

export default FileUploadButton;