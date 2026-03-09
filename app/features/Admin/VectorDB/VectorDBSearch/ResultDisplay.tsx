import styles from './ResultDisplay.module.scss';
import classNames from 'classnames/bind';
import useI18n from '~/shared/hooks/useI18n';
const cx = classNames.bind(styles);

interface VectorFileType {
    fileName: string;
    taskType: 'doc_gen' | 'summary' | 'qna';
    securityLevel?: number;
    page?: number;
    score?: number;
    snippet?: string;
    path?: string;
    docId?: string;
}

interface ResultDisplayProps {
    mode: 'rag' | 'file';
    documents: VectorFileType[];
    resultText?: string;
    isRagLoading?: boolean;
    ragError?: string | null;
    isTyping?: boolean;
    enableTypingEffect?: boolean;
    onToggleTypingEffect?: () => void;
    onDeleteFile?: (file: VectorFileType) => void;
    // 파일 모드 전용(멀티 선택/삭제)
    selectedKeys?: Set<string>;
    onToggleSelectKey?: (fileKey: string, checked: boolean) => void;
    allSelected?: boolean;
    onSelectAllChange?: (checked: boolean) => void;
    onDeleteSelectedFiles?: () => void;
    question?: string;
    isQuestionTyping?: boolean;
    deletingKey?: string | null;
    deletingKeys?: Set<string>;
    isSearchCancelled?: boolean;
    onStopSearch?: () => void;
    isBulkDeleting?: boolean;
}

const ResultDisplay = ({
    mode,
    documents,
    resultText,
    isRagLoading,
    ragError,
    isTyping,
    enableTypingEffect,
    onToggleTypingEffect,
    onDeleteFile,
    selectedKeys,
    onToggleSelectKey,
    allSelected,
    onSelectAllChange,
    onDeleteSelectedFiles,
    question,
    isQuestionTyping,
    deletingKey,
    deletingKeys,
    isSearchCancelled,
    onStopSearch,
    isBulkDeleting,
}: ResultDisplayProps) => {
    const { tx } = useI18n();
    return (
        <div className={cx('result_panel', mode)}>
            <h1 className={cx('title')}>{tx('조회 결과', 'Results')}</h1>

            {mode === 'file' && (
                <>
                    <h2 className={cx('subtitle')}>{tx('파일 목록', 'Files')}</h2>
                    <div className={cx('toolbar')}>
                        <label className={cx('left')}>
                            <input
                                type="checkbox"
                                checked={Boolean(allSelected)}
                                onChange={e => onSelectAllChange && onSelectAllChange(e.target.checked)}
                                className={cx('customCheckbox')}
                                disabled={isBulkDeleting}
                            />
                            <span className={cx('count')}>{tx(`${selectedKeys ? selectedKeys.size : 0}개 선택됨`, `${selectedKeys ? selectedKeys.size : 0} selected`)}</span>
                        </label>
                        <div className={cx('right')}>
                            <button
                                className={cx('btn', 'danger')}
                                onClick={() => onDeleteSelectedFiles && onDeleteSelectedFiles()}
                                disabled={!selectedKeys || selectedKeys.size === 0 || isBulkDeleting}>
                                <img src="/trash.svg" alt="trash" className={cx('trashBtn')} />
                                {isBulkDeleting ? tx('삭제 중...', 'Deleting...') : tx('삭제', 'Delete')}
                            </button>
                        </div>
                    </div>

                    <ul className={cx('documents', { disabled: isBulkDeleting })}>
                        {documents.map((doc, idx) => {
                            const docKey = `${doc.fileName}__${doc.taskType}`;
                            const isDeleting = deletingKey === docKey || (deletingKeys ? deletingKeys.has(docKey) : false);
                            const isSelected = selectedKeys ? selectedKeys.has(docKey) : false;
                            return (
                                <li
                                    key={`${doc.fileName}-${doc.taskType}-${idx}`}
                                    className={cx({ deleting: isDeleting, selected: isSelected })}
                                    onClick={() => {
                                        if (!isBulkDeleting && !isDeleting) {
                                            onToggleSelectKey && onToggleSelectKey(docKey, !isSelected);
                                        }
                                    }}>
                                    <div className={cx('file_row_left')}>
                                        <input
                                            type="checkbox"
                                            className={cx('customCheckbox')}
                                            checked={isSelected}
                                            onClick={e => e.stopPropagation()}
                                            onChange={e => onToggleSelectKey && onToggleSelectKey(docKey, e.target.checked)}
                                            disabled={isBulkDeleting || isDeleting}
                                        />
                                        <span className={cx('file_label')}>
                                            {doc.fileName} [{doc.taskType}]
                                        </span>
                                        {doc.securityLevel != null && (
                                            <span className={cx('security_badge', `level_${doc.securityLevel}`)}>
                                                Lv.{doc.securityLevel}
                                            </span>
                                        )}
                                        {isDeleting && <span className={cx('deleting_indicator')}>{tx('삭제 중...', 'Deleting...')}</span>}
                                    </div>
                                    {!isDeleting && (
                                        <figure
                                            onClick={e => {
                                                e.stopPropagation();
                                                if (!isBulkDeleting) onDeleteFile?.(doc);
                                            }}
                                            style={{ pointerEvents: isBulkDeleting ? 'none' : undefined }}>
                                            <img src="/cancel.png" alt={tx('삭제', 'Delete')} />
                                        </figure>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}

            {mode === 'rag' && (
                <>
                    <h2 className={cx('subtitle')}>{tx('RAG 서칭 결과', 'RAG search results')}</h2>
                    <p className={cx('rag_item_description')}>
                        <span>{tx('파일명/page/score', 'filename/page/score')}</span> {tx('을 확인 하실 수 있습니다.', 'are displayed.')}
                    </p>
                    {isRagLoading && (
                        <div style={{ textAlign: 'left', padding: 0, marginTop: 10 }}>
                            <div>{tx('RAG 검색 중입니다 잠시 기다려주세요.', 'Searching RAG... Please wait.')}</div>
                        </div>
                    )}
                    {!isRagLoading && ragError && (
                        <div style={{ color: 'red', padding: 10 }}>
                            <strong>{tx('에러', 'Error')}:</strong> {ragError}
                        </div>
                    )}
                    {!isRagLoading && !ragError && documents.length === 0 && question && (
                        <div className={cx('empty_state')}>{tx('적절한 답변을 찾지 못했습니다. 검색어를 바꿔 다시 시도해 보세요.', 'No suitable answer found. Try different keywords.')}</div>
                    )}
                    {!isRagLoading && !ragError && documents.length === 0 && (
                        <div style={{ padding: 10, color: '#666' }}>{tx('검색어를 입력하고 검색을 눌러 결과를 확인하세요.', 'Enter a query and press search to see results.')}</div>
                    )}
                    {!isRagLoading && !ragError && documents.length > 0 && (
                        <ul className={cx('documents')}>
                            {documents.map((doc, idx) => {
                                // RAG 목록 렌더 부분의 displayName 계산 교체
                                const displayName = (() => {
                                    if (doc.fileName) return doc.fileName;
                                    if (typeof doc.path === 'string') {
                                        const last = doc.path.split('/').pop();
                                        if (last) return last;
                                    }
                                    return 'Unknown';
                                })().replace(/\.txt$/i, '.pdf');
                                const pageText = typeof doc.page === 'number' ? `page=${doc.page}` : undefined;
                                const scoreText = typeof doc.score === 'number' ? `score=${doc.score.toFixed(4)}` : undefined;
                                const headerLine = [displayName, pageText, scoreText].filter(Boolean).join(' / ');
                                return (
                                    <div>
                                        <li key={`${doc.fileName}-${idx}`} className={cx('rag_item')}>
                                            <div className={cx('rag_item_header')}>{headerLine}</div>
                                        </li>
                                        <div className={cx('rag_item_snippet_container')}>
                                            {doc.snippet && <p className={cx('rag_item_snippet')}>{doc.snippet}</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </ul>
                    )}
                </>
            )}

            {/* RAG 텍스트 박스는 현재 요구사항에 따라 숨김 */}
        </div>
    );
};

export default ResultDisplay;
