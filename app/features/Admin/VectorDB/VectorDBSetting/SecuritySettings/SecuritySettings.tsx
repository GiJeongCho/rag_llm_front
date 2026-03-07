// app/features/Admin/VectorDB/VectorDBSetting/SecuritySettings/SecuritySettings.tsx
import React, { useMemo, useState, useRef, useEffect } from 'react';
import Modal from '../../../../../shared/ui/Modal/Modal';
import styles from './SecuritySettings.module.scss';
import classNames from 'classnames/bind';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

interface SecuritySettingsProps {
    service: 'doc_gen' | 'summary' | 'qna';
    onServiceChange: (service: 'doc_gen' | 'summary' | 'qna') => void;
    maxLevel: number;
    levelInputs: Record<string, string>;
    onLevelInputChange: (key: string, value: string) => void;
    onSaveSecurity: () => void;
    isSavingSecurity: boolean;
    isSecurityReady?: boolean;
    securityError?: Error | null;
    // 파일 관련 props 추가
    levelFiles: Record<string, File | null>;
    onLevelFileChange: (key: string, file: File | null) => void;
    onAddKeywordsFromFile: (key: string) => void;
    levelUploadState: Record<string, 'idle' | 'uploading' | 'success' | 'error'>;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({
    service,
    onServiceChange,
    maxLevel,
    levelInputs,
    onLevelInputChange,
    onSaveSecurity,
    isSavingSecurity,
    isSecurityReady,
    securityError,
    levelFiles,
    onLevelFileChange,
    onAddKeywordsFromFile,
    levelUploadState,
}) => {
    const { tx } = useI18n();
    const [editing, setEditing] = useState<boolean>(true);
    const [drafts, setDrafts] = useState<Record<string, string>>({
        '1': '',
        '2': '',
        '3': '',
    });
    const [focusedKey, setFocusedKey] = useState<string | null>(null);

    const isAllowedFile = (file: File) => {
        return true;
    };

    const handleDropFile = (key: string) => (e: React.DragEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const dropped = e.dataTransfer?.files?.[0];
        if (!dropped) return;

        onLevelFileChange(key, dropped);
    };

    const parseTokens = (raw: string) => {
        const src = String(raw || '');
        if (src.includes('|')) {
            return src
                .split('|')
                .map(s => s.trim())
                .filter(Boolean);
        }
        // 호환: 기존 공백 분리 기반 데이터
        return src
            .split(/\s+/)
            .map(s => s.trim())
            .filter(Boolean);
    };

    const isValidTokens = (raw: string) => {
        const tokens = parseTokens(raw);
        if (tokens.length === 0) return true;
        return tokens.every(t => t.length > 0);
    };

    const canSave = useMemo(() => {
        return !!editing;
    }, [editing]);

    const renderChips = (raw: string, key: string) => {
        const tokens = parseTokens(raw);
        if (tokens.length === 0) return <span className={cx('chipEmpty')}>{tx('키워드 없음', 'No keywords')}</span>;

        return (
            <div className={cx('chipsWrap')}>
                <div className={cx('chips')}>
                    {tokens.map((t, i) => (
                        <span key={`${t}-${i}`} className={cx('chip')}>
                            {t}
                        </span>
                    ))}
                </div>
            </div>
        );
    };

    const addTokens = (key: string, list: string[]) => {
        const current = parseTokens(levelInputs[key] ?? '');
        const toAdd = list.map(s => s.trim()).filter(Boolean);
        if (toAdd.length === 0) return;
        const next = [...current, ...toAdd];
        onLevelInputChange(key, next.join(' | '));
    };

    const removeTokenAt = (key: string, index: number) => {
        const current = parseTokens(levelInputs[key] ?? '');
        if (index < 0 || index >= current.length) return;
        current.splice(index, 1);
        onLevelInputChange(key, current.join(' | '));
    };

    const handleDraftChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.includes(',')) {
            const parts = value.split(',');
            const commit = parts
                .slice(0, -1)
                .map(s => s.trim())
                .filter(Boolean);
            addTokens(key, commit);
            const last = parts[parts.length - 1];
            setDrafts(prev => ({ ...prev, [key]: last }));
            return;
        }
        setDrafts(prev => ({ ...prev, [key]: value }));
    };

    const handleDraftKeyDown = (key: string) => (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const v = (drafts[key] || '').trim();
            if (v) {
                addTokens(key, [v]);
                setDrafts(prev => ({ ...prev, [key]: '' }));
            }
            return;
        }
        if (e.key === 'Backspace') {
            const v = drafts[key] || '';
            if (!v) {
                const current = parseTokens(levelInputs[key] ?? '');
                if (current.length > 0) {
                    e.preventDefault();
                    current.pop();
                    onLevelInputChange(key, current.join(' '));
                }
            }
        }
    };

    const renderRowContent = (key: string) => {
        if (editing) {
            const value = levelInputs[key] ?? '';
            const invalid = !!value && !isValidTokens(value);
            const selectedFile = levelFiles[key];
            const status = levelUploadState[key];
            const selectedName = String(selectedFile?.name || '').toLowerCase();

            return (
                <div className={cx('levelInput')}>
                    <div className={cx('chipsWrap')}>
                        <div className={cx('chips')}>
                            {parseTokens(value).map((t, i) => (
                                <span key={`${t}-${i}`} className={cx('chip')} onClick={() => removeTokenAt(key, i)} role="button">
                                    {t}
                                </span>
                            ))}
                            <input
                                value={drafts[key] ?? ''}
                                onChange={handleDraftChange(key)}
                                onKeyDown={handleDraftKeyDown(key)}
                                placeholder={tx('태그를 입력하세요', 'Enter tags')}
                                className={cx('chipInput', { invalid })}
                                onFocus={() => setFocusedKey(key)}
                                onBlur={() => setFocusedKey(prev => (prev === key ? null : prev))}
                            />
                        </div>
                        {focusedKey === key ? (
                            <div className={cx('hintOverlay')}>
                                <p className={cx('hintText')}>
                                    {tx('쉼표 또는 엔터를 입력하면 태그가 등록됩니다. 등록된 태그는 클릭하거나 백스페이스 키를 눌러 삭제할 수 있습니다.', 'Press comma or Enter to add tags. Click a tag or press Backspace to remove the last tag.')}
                                </p>
                            </div>
                        ) : null}
                    </div>

                    <div className={cx('fileSection')}>
                        <div className={cx('fileInputGroup')}>
                            <input
                                type="file"
                                accept=".txt,.csv,.pdf"
                                onChange={e => onLevelFileChange(key, e.target.files?.[0] || null)}
                                className={cx('fileInput')}
                                id={`file-${key}`}
                            />
                            <label
                                htmlFor={`file-${key}`}
                                className={cx('fileLabel')}
                                onDragOver={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }}
                                onDrop={handleDropFile(key)}>
                                {selectedFile ? selectedFile.name : tx('파일 선택', 'Choose file')}
                            </label>
                        </div>
                        <button
                            type="button"
                            className={cx('addFromFileButton')}
                            onClick={() => onAddKeywordsFromFile(key)}
                            disabled={!selectedFile || status === 'uploading'}>
                            {tx(`분류(level${key})에 추가`, `Add to level ${key}`)}
                        </button>
                        <div className={cx('statusWrap')}>
                            {status === 'uploading' && <span className={cx('status', 'uploading')}>{tx('업로드 중입니다. 잠시 기다려주세요.', 'Uploading... Please wait.')}</span>}
                            {status === 'success' && <span className={cx('status', 'success')}>{tx('추가 완료', 'Added')}</span>}
                            {status === 'error' && <span className={cx('status', 'error')}>{tx('추가 실패', 'Failed')}</span>}
                        </div>
                    </div>
                </div>
            );
        }

        return <div className={cx('levelPreview')}>{renderChips(levelInputs[key] ?? '', key)}</div>;
    };

    const renderSecurityLevelRows = () => {
        const rows: React.ReactNode[] = [];
        const count = Math.max(1, maxLevel);

        for (let i = 1; i <= count; i += 1) {
            const key = String(i);
            rows.push(
                <div key={key} className={cx('levelRow')}>
                    <div className={cx('levelHeader')}>
                        <strong>{`level${key}`}</strong>
                        {/* open 아이콘 제거 */}
                    </div>
                    {renderRowContent(key)}
                </div>
            );
        }

        return <>{rows}</>;
    };

    const handleClickSave = () => {
        onSaveSecurity();

        lastSavedRef.current = normalizeTokensRecord(levelInputs);
        setEditing(false);
    };

    // 키워드 저장 안됐을 때 모달
    const [unsavedModalOpen, setUnsavedModalOpen] = useState(false);
    const [pendingService, setPendingService] = useState<'doc_gen' | 'summary' | 'qna' | null>(null);

    const normalizeTokensRecord = (inputs: Record<string, string>) => {
        const out: Record<string, string[]> = {};
        Object.keys(inputs || {}).forEach(k => {
            const arr = parseTokens(inputs[k] ?? '');
            // 비교 안정성을 위해 정렬
            out[k] = arr
                .map(s => s.trim())
                .filter(Boolean)
                .sort((a, b) => a.localeCompare(b));
        });
        return out;
    };

    const deepEqual = (a: Record<string, string[]>, b: Record<string, string[]>) => {
        const ak = Object.keys(a).sort();
        const bk = Object.keys(b).sort();
        if (ak.length !== bk.length) return false;
        for (let i = 0; i < ak.length; i += 1) {
            if (ak[i] !== bk[i]) return false;
            const av = a[ak[i]] || [];
            const bv = b[bk[i]] || [];
            if (av.length !== bv.length) return false;
            for (let j = 0; j < av.length; j += 1) {
                if (av[j] !== bv[j]) return false;
            }
        }
        return true;
    };

    // 마지막 저장 스냅샷(초기 마운트 시점 값으로 초기화)
    const lastSavedRef = useRef<Record<string, string[]>>(normalizeTokensRecord(levelInputs));

    // 서비스 변경 or 서버 데이터 로드 시 lastSavedRef 동기화
    // → 외부에서 levelInputs가 바뀌면 "저장된 상태"로 간주
    const prevServiceRef = useRef(service);
    useEffect(() => {
        // 서비스(탭)가 전환되었거나, 서버 데이터가 로드된 경우 스냅샷 갱신
        if (prevServiceRef.current !== service) {
            prevServiceRef.current = service;
            lastSavedRef.current = normalizeTokensRecord(levelInputs);
        }
    }, [service, levelInputs]);

    // 서버 데이터가 처음 로드될 때도 동기화 (마운트 시 빈값 → 서버값 변경)
    const initializedRef = useRef(false);
    useEffect(() => {
        if (!initializedRef.current) {
            const current = normalizeTokensRecord(levelInputs);
            const hasData = Object.values(current).some(arr => arr.length > 0);
            if (hasData) {
                lastSavedRef.current = current;
                initializedRef.current = true;
            }
        }
    }, [levelInputs]);

    // 현재 변경 여부
    const hasUnsavedKeywords = useMemo(() => {
        const current = normalizeTokensRecord(levelInputs);
        return !deepEqual(current, lastSavedRef.current);
    }, [levelInputs]);

    // 서비스 변경 시도 → 변경사항 있으면 모달, 없으면 바로 변경
    const attemptChangeService = (next: 'doc_gen' | 'summary' | 'qna') => {
        if (hasUnsavedKeywords) {
            setPendingService(next);
            setUnsavedModalOpen(true);
            return;
        }
        onServiceChange(next);
    };

    // 모달 액션
    const confirmDiscardAndChange = () => {
        if (pendingService) {
            // 변경사항을 버리고 이동 → 현재 스냅샷을 현재 값으로 리셋
            lastSavedRef.current = normalizeTokensRecord(levelInputs);
            onServiceChange(pendingService);
        }
        setUnsavedModalOpen(false);
        setPendingService(null);
    };

    const cancelChange = () => {
        setUnsavedModalOpen(false);
        setPendingService(null);
    };

    return (
        <section className={cx('securitySection')}>
            <div className={cx('flex')}>
                <h2 className={cx('sectionTitle')}>{tx('보안 설정', 'Security settings')}</h2>
                <button type="button" className={cx('securityEditBtn')} onClick={() => setEditing(true)}>
                    <img src="/edit.svg" alt="edit" />
                    {tx('키워드 수정&추가', 'Edit/Add keywords')}
                </button>
            </div>

            <div className={cx('securityGrid')}>
                <div className={cx('securityCard')}>
                    <div className={cx('serviceSelector')}>
                        <label className={cx('label')}>{tx('서비스별 설정', 'Per-service settings')}</label>
                        <select value={service} onChange={e => attemptChangeService(e.target.value as 'doc_gen' | 'summary' | 'qna')} className={cx('select')}>
                            <option value="doc_gen">{tx('문서생성', 'Doc generation')}</option>
                            <option value="summary">{tx('요약', 'Summarization')}</option>
                            <option value="qna">{tx('질의응답', 'Q&A')}</option>
                        </select>
                    </div>

                    <div className={cx('levelGrid', { 'no-save-button': !editing })}>{renderSecurityLevelRows()}</div>

                    {editing ? (
                        <div className={cx('buttonGroup')}>
                            <button onClick={handleClickSave} disabled={isSavingSecurity || !isSecurityReady || !canSave} className={cx('saveButton')}>
                                {isSavingSecurity ? tx('저장 중...', 'Saving...') : tx('보안 설정 저장', 'Save security settings')}
                            </button>
                        </div>
                    ) : null}

                    {securityError ? <p className={cx('error')}>{tx('에러', 'Error')}: {securityError.message}</p> : null}
                </div>
            </div>

            <Modal isOpen={unsavedModalOpen} onClose={cancelChange} title={tx('저장하지 않은 변경사항이 있습니다.', 'Unsaved changes')} size="sm">
                <p style={{ marginBottom: 12 }}>{tx('키워드를 저장하지 않았습니다. 변경 사항을 저장하지 않고 이동하시겠습니까?', 'You have unsaved keywords. Move without saving?')}</p>
                <div className={cx('modalActions')}>
                    <button type="button" className={cx('saveButton')} onClick={confirmDiscardAndChange}>
                        {tx('저장하지 않고 이동', 'Move without saving')}
                    </button>
                    <button type="button" className={cx('cnacleButton')} onClick={cancelChange}>
                        {tx('취소', 'Cancel')}
                    </button>
                </div>
            </Modal>
        </section>
    );
};

export default SecuritySettings;
