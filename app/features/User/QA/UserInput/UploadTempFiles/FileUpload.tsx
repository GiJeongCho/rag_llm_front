import classNames from 'classnames/bind';
import { useLayoutEffect, useRef } from 'react';
import useDeleteUserDocumentsMutation from '~/shared/hooks/useDocumentsHooks/useDeleteUserDocumentsMutation';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './FileUpload.module.scss';
import FileUploadButton from './FileUploadButton';

const cx = classNames.bind(styles);
type UploadedFile = {
    title: string;
    name: string;
    location: string;
    mime: string;
    size?: number;
};

const UUID_PATTERN =
    /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

const matchUuid = (value?: string): string | null => {
    if (typeof value !== 'string') return null;
    const match = value.match(UUID_PATTERN);
    return match ? match[1] : null;
};

const FileUpload = ({
    stream,
    fileInputRef,
    upload,
    uploadedFiles, // 상태를 직접 받음
    onRemoveFile, // 삭제 함수를 받음
    validateFiles,
}: {
    stream?: any;
    fileInputRef: any;
    upload: any;
    uploadedFiles: UploadedFile[];
    onRemoveFile: (location: string) => void;
    validateFiles: (files: File[]) => { valid: boolean; message?: string };
}) => {
    const nameRefs = useRef<Array<HTMLDivElement | null>>([]);
    const textRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const { mutate: deleteDoc, isPending } = useDeleteUserDocumentsMutation();

    const setRef =
        <T extends HTMLElement>(r: React.RefObject<(T | null)[]>, i: number) =>
        (el: T | null) => {
            r.current[i] = el;
        };

    // ❌ useEffect 제거! 상태는 부모에서 관리
    const extractDocId = (file: UploadedFile): string | null => {
        const uuidFromName = matchUuid(file.name);
        if (uuidFromName) return uuidFromName;

        const uuidFromLocation = matchUuid(file.location);
        if (uuidFromLocation) return uuidFromLocation;

        const SUFFIX = '.json';
        const fileName = typeof file.name === 'string' ? file.name.split('/').pop() || file.name : '';

        if (!fileName.endsWith(SUFFIX)) return null;

        if (typeof file.title === 'string') {
            const prefix = `${file.title}-`;
            if (fileName.startsWith(prefix)) {
                return fileName.slice(prefix.length, fileName.length - SUFFIX.length);
            }
        }
        return null;
    };

    const removePreview = (idx: number) => {
        const target = uploadedFiles[idx];
        if (!target) return;

        const docId = extractDocId(target);
        if (!docId) {
            alert('파일 정보를 찾을 수 없어 삭제할 수 없습니다.');
            return;
        }

        deleteDoc(
            { docIds: [docId] },
            {
                onSuccess: () => {
                    console.log('✅ [FileUpload] 서버 삭제 성공');
                    onRemoveFile(target.location); // ✅ 부모 상태 업데이트
                },
                onError: error => {
                    console.error('❌ [FileUpload] 서버 삭제 실패:', error);
                    alert('파일 삭제에 실패했습니다.');
                },
            }
        );
    };

    useLayoutEffect(() => {
        if (uploadedFiles.length === 0) return;
        const apply = () => {
            uploadedFiles.forEach((_, i) => {
                const nameEl = nameRefs.current[i];
                const textEl = textRefs.current[i];
                if (!nameEl || !textEl) return;
                const shift = Math.min(0, nameEl.offsetWidth - textEl.scrollWidth);
                textEl.style.setProperty('--shift', `${shift}px`);
            });
        };
        requestAnimationFrame(apply);
    }, [uploadedFiles]);

    return (
        <div className={cx('upload_container')}>
            <div className={cx('upload_button')}>
                <FileUploadButton stream={stream} fileInputRef={fileInputRef} upload={upload} validateFiles={validateFiles} />
            </div>
            <div className={cx('loading_container')}>
                {uploadedFiles.length > 0 && (
                    <ul className={cx('preview_list')}>
                        {uploadedFiles.map((p, idx) => (
                            <li key={p.location} className={cx('preview_card')}>
                                <div className={cx('preview_info')}>
                                    <div className={cx('preview_name')} ref={setRef(nameRefs, idx)}>
                                        <span className={cx('preview_name_text')} ref={setRef(textRefs, idx)}>
                                            {p.title}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className={cx('preview_remove')}
                                    onClick={() => removePreview(idx)}
                                    aria-label="미리보기 제거"
                                    disabled={isPending}>
                                    ✕
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                {upload.isPending && <Loading size="sm" variant="default" centered={false} message={''} />}
            </div>
        </div>
    );
};

export default FileUpload;
