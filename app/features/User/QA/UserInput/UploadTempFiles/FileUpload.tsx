import classNames from 'classnames/bind';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useDeleteUserDocumentsMutation from '~/features/User/QA/hooks/useDeleteUserDocumentsMutation';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './FileUpload.module.scss';
import FileUploadButton from './FileUploadButton';

const cx = classNames.bind(styles);

const FileUpload = ({
    stream,
    fileInputRef,
    upload,
    onFilesChange,
    validateFiles,
}: {
    stream?: any;
    fileInputRef: any;
    upload: any;
    onFilesChange: (files: Array<{title: string; name: string; location: string; mime: string; size?: number }>) => void;
    validateFiles: (files: File[]) => { valid: boolean; message?: string };
}) => {
    const [previewFiles, setPreviewFiles] = useState<Array<{
        title: string; url?: string; name: string; mime: string, location: string; size?: number;
    }>>([]);
    const nameRefs = useRef<Array<HTMLDivElement | null>>([]);
    const textRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const { mutate, isPending } = useDeleteUserDocumentsMutation();

    const setRef =
        <T extends HTMLElement>(r: React.RefObject<(T | null)[]>, i: number) =>
            (el: T | null) => {
                r.current[i] = el;
            };

    useEffect(() => {
        if (!upload.isSuccess || !upload.data) return;
        const d = upload.data as any;
        const docs = Array.isArray(d?.documents) ? d.documents : [];
        const uploadedMime = d?._uploadedMime || 'application/octet-stream';
        const uploadedSize = d?._uploadedSize; // 🎯 크기 정보도 받을 수 있으면
    
        if (docs.length === 0) return;
        console.log('📥 [FileUpload] 업로드된 문서:', docs);

        setPreviewFiles(prev =>
            prev.concat(
                docs.map((doc: any) => ({
                    title: doc?.title || doc?.chunkSource || doc?.name || '문서',
                    url: typeof doc?.url === 'string' ? doc.url : undefined,
                    name: doc?.location || doc?.name,
                    location: doc?.location || doc?.name,
                    mime: uploadedMime,
                    size: uploadedSize,
                }))
            )
        );
    }, [upload.isSuccess, upload.data]);

    // 🎯 previewFiles 변경 시 부모에게 알림
    useEffect(() => {
        if (!onFilesChange) return;
        const files = previewFiles.map(f => ({ 
            title: f.title,
            name: f.name,
            location: f.location,
            mime: f.mime,
            size: f.size,
         }));
        console.log('📤 [FileUpload] onFilesChange 호출:', files);
        onFilesChange(files);
    }, [previewFiles, onFilesChange]);

    const extractDocId = (name: string, title?: string): string | null => {
        const SUFFIX = '.json';
        if (typeof name !== 'string' || !name.endsWith(SUFFIX)) return null;

        // 🎯 경로에서 파일명만 추출 (예: 'documents-info/file.json' -> 'file.json')
        const fileName = name.split('/').pop() || name;

        if (typeof title === 'string') {
            const prefix = `${title}-`;
            if (fileName.startsWith(prefix)) {
                const id = fileName.slice(prefix.length, fileName.length - SUFFIX.length);
                console.log('🔍 [FileUpload] 추출된 docId:', id, {
                    originalName: name, fileName, title, prefix
                });
                return id;
            }
        }
        
        console.warn('⚠️ [FileUpload] docId 추출 실패 - 패턴 불일치:', {
            name, fileName, title, expectedPrefix: title ? `${title}-` : 'undefined'
        });
        return null;
    };

    const removePreview = (idx: number) => {
        const target = previewFiles[idx];
        if (!target) return;
        
        console.log('🗑️ [FileUpload] 파일 삭제 시도:', target.title);

        const docId = extractDocId(target.name, target.title);
        if (!docId) {
            // extractDocId 함수에서 이미 상세 로그 출력
            alert('파일 정보를 찾을 수 없어 삭제할 수 없습니다.');
            return;
        }
        
        console.log('🗑️ [FileUpload] 서버에 삭제 요청:', docId);
        mutate(
            { docIds: [docId] },
            {
                onSuccess: () => {
                    console.log('✅ [FileUpload] 서버 삭제 성공');
                    setPreviewFiles(prev => prev.filter((_, i) => i !== idx));
                },
                onError: (error) => {
                    console.error('❌ [FileUpload] 서버 삭제 실패:', error);
                    alert('파일 삭제에 실패했습니다.');
                }
            }
        );
    };

    useLayoutEffect(() => {
        if (previewFiles.length === 0) return;
        const apply = () => {
            previewFiles.forEach((_, i) => {
                const nameEl = nameRefs.current[i];
                const textEl = textRefs.current[i];
                if (!nameEl || !textEl) return;
                const shift = Math.min(0, nameEl.offsetWidth - textEl.scrollWidth);
                textEl.style.setProperty('--shift', `${shift}px`);
            });
        };
        requestAnimationFrame(apply);
    }, [previewFiles]);

    return (
        <div className={cx('upload_container')}>
            <div className={cx('upload_button')}>
                <FileUploadButton 
                    stream={stream} 
                    fileInputRef={fileInputRef} 
                    upload={upload}
                    validateFiles={validateFiles}
                />
            </div>
            <div className={cx('loading_container')}>
                {previewFiles.length > 0 && (
                    <ul className={cx('preview_list')}>
                        {previewFiles.map((p, idx) => (
                            <li key={idx} className={cx('preview_card')}>
                                {p.url && (
                                    <div className={cx('preview_thumb')}>
                                        <img src={p.url} alt="" className={cx('preview_img')} />
                                    </div>
                                )}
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