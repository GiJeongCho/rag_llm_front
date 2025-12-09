import classNames from 'classnames/bind';
import { useEffect, useMemo, useState } from 'react';
import Dropzone from '~/shared/ui/Dropzone/Dropzone';
import styles from './DatasetUploadSection.module.scss';
import { loadFineTuneState, saveFineTuneState } from '~/shared/lib/persistUpload';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type Props = {
    onFiles?: (files: File[]) => void;
    onSelectTrainFile?: (file: File | null) => void;
};

type ListedItem = {
    id: string;
    file: File;
    name: string;
    valid: boolean;
};

const DatasetUploadSection = ({ onFiles, onSelectTrainFile }: Props) => {
    const { tx } = useI18n();
    const [items, setItems] = useState<ListedItem[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const validate = (file: File): boolean => {
        const name = file.name.toLowerCase();
        // 가벼운 확장자 검증: 텍스트/스프레드시트/오디오/CSV 등 허용
        const allowed = [
            // ".txt",
            '.csv',
            // ".tsv",
            // ".xlsx",
            // ".xls",
            // ".json",
            // ".md",
            // ".docx",
            // ".wav",
            // ".mp3",
            // ".m4a",
        ];
        const hasKnownExt = allowed.some(ext => name.endsWith(ext));
        // 확장자가 없어도 이름만 있는 데이터셋을 허용 (스크린샷 케이스 대응)
        const looksLikeNoExt = !name.includes('.');
        return hasKnownExt || looksLikeNoExt;
    };

    const handleFiles = (files: File[]) => {
        const next: ListedItem[] = files.map(f => ({
            id: `${f.name}-${f.size}-${f.lastModified}`,
            file: f,
            name: f.name,
            valid: validate(f),
        }));
        setItems(prev => {
            // 이름 기준 중복 제거
            const map = new Map<string, ListedItem>();
            [...prev, ...next].forEach(it => {
                if (!map.has(it.id)) map.set(it.id, it);
            });
            return Array.from(map.values());
        });
        const first = files && files[0] ? files[0] : null;
        saveFineTuneState({ trainSetFileName: first ? first.name : null });
        if (onFiles) onFiles(files);
    };

    const handleRemove = (id: string) => {
        setItems(prev => prev.filter(x => x.id !== id));
    };

    const hasItems = useMemo(() => items.length > 0, [items]);

    // 복원: 저장된 파일명 표시용으로 복구
    useEffect(() => {
        const { trainSetFileName } = loadFineTuneState();
        if (trainSetFileName && trainSetFileName.trim().length > 0) {
            const fake = new File([''], trainSetFileName);
            setItems([{
                id: `${trainSetFileName}-display`,
                file: fake,
                name: trainSetFileName,
                valid: validate(fake),
            }]);
            setSelectedFile(fake);
            if (onSelectTrainFile) onSelectTrainFile(null);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section className={cx('section')} aria-labelledby="dataset-upload-title">
            <h2 id="dataset-upload-title" className={cx('title')}>
                {tx('Dataset 업로드', 'Upload dataset')}
            </h2>
            <p className={cx('desc')}>
                {tx('파인튜닝 시 더 많은 데이터를 사용할수록 일반화 성능이 높아집니다. 가능하다면 전체 데이터를 활용하세요.', 'More data can improve generalization; use as much as possible.')}
            </p>
            <div className={cx('dz_container')}>
                <Dropzone
                    onFiles={files => {
                        handleFiles(files);
                        const first = files && files[0] ? files[0] : null;
                        setSelectedFile(first);
                        saveFineTuneState({ trainSetFileName: first ? first.name : null });
                        if (onSelectTrainFile) onSelectTrainFile(first);
                    }}
                    multiple={false}
                    activeClassName={cx('drag_active')}
                    accept={{ 'text/csv': ['.csv'] }}
                    subText="Only CSV files are supported"
                />
            </div>

            {hasItems && (
                <div className={cx('file_list_wrap')}>
                    <ul className={cx('file_list')}>
                        {items.map(it => (
                            <li key={it.id} className={cx('file_item')}>
                                <p className={cx('file_name')}>{it.name}</p>
                                <span
                                    className={cx('status', { ok: it.valid, error: !it.valid })}
                                    aria-label={it.valid ? 'valid' : 'invalid'}
                                />
                                <button type="button" className={cx('remove_btn')} aria-label="remove" onClick={() => handleRemove(it.id)}>
                                    ×
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* 서버 경로/파일명 입력 UI 제거 */}
        </section>
    );
};

export default DatasetUploadSection;
