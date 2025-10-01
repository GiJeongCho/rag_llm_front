import classNames from 'classnames/bind';
import styles from './FileUploadButton.module.scss';
const cx = classNames.bind(styles);

const FileUploadButton = ({ stream, fileInputRef, upload }: { stream?: any; fileInputRef: any; upload: any }) => {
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

        for (const f of files) {
            await upload.mutateAsync({ files: [f] });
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
