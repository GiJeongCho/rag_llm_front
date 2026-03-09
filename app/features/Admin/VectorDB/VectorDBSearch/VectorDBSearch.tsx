import { useState, useEffect } from 'react';
import styles from './VectorDBSearch.module.scss';
import classNames from 'classnames/bind';
import SearchMethodSelector from './SearchMethodSelector';
import TopKSelector from './TopKSelector';
import UserSecurityLevelSelector from './UserSecurityLevelSelector';
import SearchInput from './SearchInput';
import ResultDisplay from './ResultDisplay';
import RerankTopN from './RerankTopN';
import { useTypingEffect } from './hooks/useTypingEffect';

import api from '../../../../api';
import Modal from '../../../../shared/ui/Modal/Modal';
import useI18n from '~/shared/hooks/useI18n';
import Loading from '~/shared/ui/Loading/Loading';

const cx = classNames.bind(styles);

interface VectorFileType {
    fileName: string;
    taskType: 'doc_gen' | 'summary' | 'qna';
    securityLevel?: number;
    // RAG 검색 전용 메타
    page?: number;
    score?: number;
    snippet?: string;
    path?: string;
    docId?: string;
}

const VectorDBSearch = () => {
    const { tx } = useI18n();
    const [searchType, setSearchType] = useState<'rag' | 'file'>('rag');
    const [vectorFiles, setVectorFiles] = useState<VectorFileType[]>([]);
    const [allVectorFiles, setAllVectorFiles] = useState<VectorFileType[]>([]);
    const [vectorOverview, setVectorOverview] = useState<any>(null);
    const [selectedTaskType, setSelectedTaskType] = useState<'doc_gen' | 'summary' | 'qna'>('doc_gen');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [resultText, setResultText] = useState<string>('');
    const [topK, setTopK] = useState<number>(5);
    const [reRanktopN, setReRanktopN] = useState<number>(1);
    const [securityLevel, setSecurityLevel] = useState<number>(1);
    const [searchMode, setSearchMode] = useState<string>('hybrid');
    const [isRagLoading, setIsRagLoading] = useState<boolean>(false);
    const [showTopKInvalidModal, setShowTopKInvalidModal] = useState<boolean>(false);
    const [ragError, setRagError] = useState<string | null>(null);
    const [enableTypingEffect, setEnableTypingEffect] = useState<boolean>(true);
    const [ragSearchResults, setRagSearchResults] = useState<VectorFileType[]>([]);
    const [lastQuestion, setLastQuestion] = useState<string>('');
    const [isSearchCancelled, setIsSearchCancelled] = useState<boolean>(false);

    // 파일 삭제
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    // 삭제 대상에 파일명과 taskType 함께 저장
    const [fileToDelete, setFileToDelete] = useState<VectorFileType | null>(null);
    const [deletingKey, setDeletingKey] = useState<string | null>(null);
    const [isDeletingInModal, setIsDeletingInModal] = useState<boolean>(false);
    const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState<boolean>(false);
    const [isBulkDelete, setIsBulkDelete] = useState<boolean>(false);
    const [deletingKeys, setDeletingKeys] = useState<Set<string>>(new Set());

    const handleDeleteClick = (file: VectorFileType) => {
        setFileToDelete(file);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        if (!fileToDelete) return;

        try {
            const key = `${fileToDelete.fileName}__${fileToDelete.taskType}`;
            setDeletingKey(key);
            setIsDeletingInModal(true);
            await api.v1.deleteVectorFilesV1AdminVectorDeleteDelete({
                filesToDelete: [fileToDelete.fileName],
                taskType: fileToDelete.taskType,
            });

            // 삭제 성공 시 정확한 fileName & taskType 조합만 제거
            setAllVectorFiles(prev => prev.filter(item => !(item.fileName === fileToDelete.fileName && item.taskType === fileToDelete.taskType)));
            setVectorFiles(prev => prev.filter(item => !(item.fileName === fileToDelete.fileName && item.taskType === fileToDelete.taskType)));

            setShowDeleteModal(false);
            setFileToDelete(null);
            setDeletingKey(null);
            setIsDeletingInModal(false);
        } catch (error) {
            console.error('파일 삭제 실패:', error);
            alert(tx('삭제 중 오류가 발생했습니다.', 'Failed to delete file.'));
            setDeletingKey(null);
            setIsDeletingInModal(false);
        }
    };

    const handleCancelDelete = () => {
        setShowDeleteModal(false);
        setFileToDelete(null);
        setIsDeletingInModal(false);
    };

    // 파일 리스트 체크박스 토글
    const handleToggleSelectKey = (fileKey: string, checked: boolean) => {
        setSelectedKeys(prev => {
            const next = new Set(prev);
            if (checked) next.add(fileKey);
            else next.delete(fileKey);
            return next;
        });
    };

    const allFilesSelected = vectorFiles.length > 0 && vectorFiles.every(f => selectedKeys.has(`${f.fileName}__${f.taskType}`));

    const handleSelectAllFiles = (checked: boolean) => {
        if (!checked) {
            setSelectedKeys(new Set());
            return;
        }
        const next = new Set<string>();
        vectorFiles.forEach(f => next.add(`${f.fileName}__${f.taskType}`));
        setSelectedKeys(next);
    };

    const handleOpenBulkDelete = () => {
        if (selectedKeys.size === 0) return;
        setShowBulkDeleteModal(true);
    };

    const handleConfirmBulkDelete = async () => {
        if (selectedKeys.size === 0) return;

        try {
            setIsBulkDelete(true);
            // 선택된 항목들을 즉시 '삭제 중' 표시
            setDeletingKeys(new Set(selectedKeys));

            const selectedDocs = vectorFiles.filter(f => selectedKeys.has(`${f.fileName}__${f.taskType}`));

            const byTask: Record<'doc_gen' | 'summary' | 'qna', Set<string>> = {
                doc_gen: new Set(),
                summary: new Set(),
                qna: new Set(),
            };
            selectedDocs.forEach(d => byTask[d.taskType].add(d.fileName));

            for (const [taskType, namesSet] of Object.entries(byTask) as [keyof typeof byTask, Set<string>][]) {
                const names = Array.from(namesSet);
                if (names.length === 0) continue;
                await api.v1.deleteVectorFilesV1AdminVectorDeleteDelete({
                    filesToDelete: names,
                    taskType,
                });
            }

            setAllVectorFiles(prev => prev.filter(it => !selectedKeys.has(`${it.fileName}__${it.taskType}`)));
            setVectorFiles(prev => prev.filter(it => !selectedKeys.has(`${it.fileName}__${it.taskType}`)));

            setSelectedKeys(new Set());
            setShowBulkDeleteModal(false);
        } catch (e) {
            console.error('파일 다중 삭제 실패:', e);
            alert('다중 삭제 중 오류가 발생했습니다.');
        } finally {
            setIsBulkDelete(false);
            setDeletingKeys(new Set());
        }
    };

    const handleCancelBulkDelete = () => {
        setShowBulkDeleteModal(false);
    };

    const handleTaskTypeChange = (taskType: string) => {
        // taskType 문자열을 정확한 타입으로 변환 후 상태 업데이트
        if (taskType === 'doc_gen' || taskType === 'summary' || taskType === 'qna') {
            setSelectedTaskType(taskType);
        }
    };
    const { displayedText, isTyping } = useTypingEffect({
        text: resultText,
        speed: 6,
        enabled: enableTypingEffect,
    });

    const { displayedText: displayedQuestion, isTyping: isQuestionTyping } = useTypingEffect({
        text: lastQuestion,
        speed: 6,
        enabled: enableTypingEffect,
    });

    useEffect(() => {
        const fetchVectorFiles = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await api.v1.listVectorFilesOverviewV1AdminVectorFilesOverviewGet();
                const data = response.data;

                setVectorOverview(data);

                let filesArray: VectorFileType[] = [];

                if (data && data.items) {
                    const items = data.items;
                    // 상태에 fileName + taskType 포함해서 저장
                    filesArray = items.map((item: any) => ({
                        fileName: item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown',
                        taskType: item.taskType || 'doc_gen',
                        securityLevel: item.securityLevel ?? 1,
                    }));
                    setAllVectorFiles(filesArray);
                    setVectorFiles(filesArray);
                } else if (data && data.files) {
                    const items = data.files;
                    filesArray = items.map((file: any) => ({
                        fileName: file.name || file.filename || 'Unknown',
                        taskType: file.taskType || 'doc_gen',
                        securityLevel: file.securityLevel ?? 1,
                    }));
                    setAllVectorFiles(items);
                    setVectorFiles(filesArray);
                } else if (Array.isArray(data)) {
                    filesArray = data.map((item: any) => ({
                        fileName: item.name || item.filename || 'Unknown',
                        taskType: item.taskType || 'doc_gen',
                        securityLevel: item.securityLevel ?? 1,
                    }));
                    setAllVectorFiles(data);
                    setVectorFiles(filesArray);
                } else {
                    console.log('data structure:', Object.keys(data || {}));
                }
            } catch (err: any) {
                let errorMessage = '벡터 파일을 불러오는데 실패했습니다.';
                if (err.code === 'NETWORK_ERROR' || err.message === 'Network Error') {
                    errorMessage = `네트워크 에러: 서버에 연결할 수 없습니다. (${api.instance.defaults.baseURL})`;
                } else if (err.response) {
                    errorMessage = `서버 에러: ${err.response.status} - ${err.response.statusText}`;
                } else if (err.request) {
                    errorMessage = `요청 실패: 서버가 응답하지 않습니다. (${api.instance.defaults.baseURL})`;
                } else {
                    errorMessage = `에러: ${err.message}`;
                }
                setError(errorMessage);
            } finally {
                setIsLoading(false);
            }
        };
        fetchVectorFiles();
    }, []);

    // 파일 목록 새로고침 함수를 전역으로 노출
    useEffect(() => {
        if (typeof window !== 'undefined') {
            (window as any).refreshVectorFiles = async () => {
                try {
                    console.log('파일 목록 새로고침 시작');
                    setIsLoading(true);
                    setError(null);
                    const response = await api.v1.listVectorFilesOverviewV1AdminVectorFilesOverviewGet();
                    const data = response.data;
                    console.log('파일 목록 API 응답:', data);

                    setVectorOverview(data);

                    let filesArray: VectorFileType[] = [];

                    if (data && data.items) {
                        const items = data.items;
                        console.log('items 데이터:', items);
                        filesArray = items.map((item: any) => ({
                            fileName: item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown',
                            taskType: item.taskType || 'doc_gen',
                        }));
                        setAllVectorFiles(filesArray);
                        setVectorFiles(filesArray);
                        console.log('파일 목록 업데이트 완료 (items):', filesArray);
                    } else if (data && data.files) {
                        const items = data.files;
                        console.log('files 데이터:', items);
                        filesArray = items.map((file: any) => ({
                            fileName: file.name || file.filename || 'Unknown',
                            taskType: file.taskType || 'doc_gen',
                        }));
                        setAllVectorFiles(items);
                        setVectorFiles(filesArray);
                        console.log('파일 목록 업데이트 완료 (files):', filesArray);
                    } else if (Array.isArray(data)) {
                        console.log('배열 데이터:', data);
                        filesArray = data.map((item: any) => ({
                            fileName: item.name || item.filename || 'Unknown',
                            taskType: item.taskType || 'doc_gen',
                        }));
                        setAllVectorFiles(data);
                        setVectorFiles(filesArray);
                        console.log('파일 목록 업데이트 완료 (array):', filesArray);
                    } else {
                        console.log('알 수 없는 데이터 구조:', data);
                    }
                } catch (err: any) {
                    console.error('파일 목록 새로고침 실패:', err);
                } finally {
                    setIsLoading(false);
                }
            };
        }
    }, []);
    // 작업 유형에 따른 필터링
    const filterFilesByTaskType = (taskType: string) => {
        const filteredItems = allVectorFiles.filter((item: VectorFileType) => item.taskType === taskType);
        setVectorFiles(filteredItems);
    };

    // ... 이하 RAG 검색, 검색어 필터링 등은 기존 코드 유지하고,
    // 파일 검색 시 vectorFiles가 객체 배열임을 반영해 필터링 로직만 약간 수정하면 됩니다

    // 파일 검색 핸들러 예시 수정 (fileName 기준 필터링)
    // const handleFileSearch = (searchTerm: string) => {
    //     if (!searchTerm.trim()) {
    //         setVectorFiles(allVectorFiles);
    //     } else {
    //         const filtered = allVectorFiles.filter(item => item.fileName.toLowerCase().includes(searchTerm.toLowerCase()));
    //         setVectorFiles(filtered);
    //     }
    // }
    //
    // ;

    // 유니코드 정규화 + 소문자화 + 확장자 제거 + 구분자 정리
    const normalize = (s: string) =>
        s
            .normalize('NFKC')
            .toLowerCase()
            .replace(/\.(pdf|txt|docx|pptx|xlsx)$/gi, '') // 확장자 제거(필요시 추가)
            .replace(/[\u200B-\u200D\uFEFF]/g, '') // 제로폭 문자 제거
            .replace(/[_\-]+/g, ' ') // 언더스코어/하이픈을 공백으로
            .replace(/\s+/g, ' ') // 연속 공백 정리
            .trim();

    const handleFileSearch = (searchTerm: string) => {
        const raw = searchTerm || '';
        const normTerm = normalize(raw);

        if (!normTerm) {
            setVectorFiles(allVectorFiles);
            return;
        }

        // 다중 키워드 AND 매칭: "리눅스 2차" → 두 단어 모두 포함해야 함
        const terms = normTerm.split(' ').filter(Boolean);

        const filtered = allVectorFiles.filter(item => {
            const name = normalize(item.fileName || '');
            return terms.every(t => name.includes(t));
        });

        setVectorFiles(filtered);
    };

    // RAG 검색 실행 핸들러
    const handleRagSearch = async (question: string) => {
        if (!question.trim()) {
            alert('질문을 입력해주세요.');
            return;
        }

        setLastQuestion(question);

        if (topK < reRanktopN) {
            setShowTopKInvalidModal(true);
            return;
        }

        try {
            setIsRagLoading(true);
            setRagError(null);
            setResultText('');
            setIsSearchCancelled(false);

            console.log('[RAG Search] request', {
                question,
                topK,
                rerank_topN: reRanktopN,
                securityLevel,
                taskType: selectedTaskType,
                searchMode,
                baseURL: api.instance.defaults.baseURL,
            });

            const response = await api.v1.ragSearchEndpointV1AdminVectorExecutePost({
                question,
                topK,
                rerank_topN: reRanktopN,
                securityLevel,
                taskType: selectedTaskType,
                searchMode: searchMode as 'hybrid' | 'semantic' | 'bm25',
                sourceFilter: null,
            });

            console.log('[RAG Search] response', response.status, response.data);

            // 응답 데이터 구조 확인 및 결과 텍스트 설정
            let resultText = '';
            if (response.data) {
                // hits 배열에서 답변 추출
                if (response.data.hits && Array.isArray(response.data.hits) && response.data.hits.length > 0) {
                    // hits 배열의 첫 번째 항목에서 답변 추출
                    const firstHit = response.data.hits[0];
                    if (firstHit.snippet) {
                        resultText = firstHit.snippet;
                    } else if (firstHit.answer) {
                        resultText = firstHit.answer;
                    } else if (firstHit.content) {
                        resultText = firstHit.content;
                    } else if (firstHit.text) {
                        resultText = firstHit.text;
                    } else if (firstHit.response) {
                        resultText = firstHit.response;
                    } else {
                        console.log('[RAG Search] First hit structure:', Object.keys(firstHit));
                        resultText = '검색 결과를 찾았지만 답변을 추출할 수 없습니다.';
                    }
                } else if (response.data.result) {
                    resultText = response.data.result;
                } else if (response.data.answer) {
                    resultText = response.data.answer;
                } else if (response.data.response) {
                    resultText = response.data.response;
                } else if (response.data.content) {
                    resultText = response.data.content;
                } else if (typeof response.data === 'string') {
                    resultText = response.data;
                } else {
                    console.log('[RAG Search] Unknown response structure:', Object.keys(response.data));
                    resultText = '검색 결과를 처리할 수 없습니다.';
                }
            } else {
                resultText = '검색 결과가 없습니다.';
            }

            setResultText(resultText);

            // RAG 결과 목록: hits 기반으로 파일/페이지/스코어/스니펫을 구성
            // hits → ragDocs 매핑 부분 교체
            const hits = Array.isArray(response.data?.hits) ? response.data.hits : [];
            const ragDocs: VectorFileType[] = hits.map((hit: any) => {
                const fromMeta =
                    hit?.file_name ||
                    hit?.filename ||
                    hit?.name ||
                    (hit?.metadata ? hit.metadata.fileName || hit.metadata.filename || hit.metadata.name : undefined);
                const fromPath = typeof hit?.path === 'string' ? hit.path.split('/').pop() : undefined;

                let rawName = fromMeta;
                if (!rawName) {
                    if (fromPath) {
                        rawName = fromPath;
                    } else if (hit?.doc_id) {
                        rawName = hit.doc_id; // 최후 폴백: UUID 가능
                    } else {
                        rawName = 'Unknown';
                    }
                }

                const cleanedName = typeof rawName === 'string' ? rawName.replace(/\.txt$/i, '').replace(/\.md$/i, '') : 'Unknown';

                let pageVal: number | undefined = undefined;
                if (typeof hit?.page === 'number') {
                    pageVal = hit.page;
                } else if (typeof hit?.chunk_idx === 'number') {
                    pageVal = hit.chunk_idx;
                }

                let scoreNum: number | undefined = undefined;
                if (typeof hit?.score === 'number') {
                    scoreNum = hit.score;
                } else if (!Number.isNaN(Number(hit?.score))) {
                    scoreNum = Number(hit?.score);
                }

                const snippetText = hit?.snippet || hit?.content || hit?.text || '';

                return {
                    fileName: cleanedName,
                    taskType: selectedTaskType,
                    page: pageVal,
                    score: scoreNum,
                    snippet: snippetText,
                    path: hit?.path,
                    docId: hit?.doc_id,
                };
            });
            setRagSearchResults(ragDocs);
        } catch (error: any) {
            console.error('RAG 검색 실패:', error);
            let errorMessage = 'RAG 검색 중 오류가 발생했습니다.';
            if (error.response) {
                errorMessage = `서버 에러: ${error.response.status} - ${error.response.statusText}`;
            } else if (error.request) {
                errorMessage = '서버가 응답하지 않습니다.';
            } else {
                errorMessage = `에러: ${error.message}`;
            }
            setRagError(errorMessage);
        } finally {
            setIsRagLoading(false);
        }
    };

    // 검색 중지 핸들러
    const handleStopSearch = () => {
        setIsSearchCancelled(true);
        setIsRagLoading(false);
        setEnableTypingEffect(false);
    };

    if (isLoading) {
        return (
            <div className={cx('vector_db_search')}>
                <div className={cx('main_panel')}>
                    <div
                        style={{
                            textAlign: 'center',
                            fontSize: 22,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '100%',
                        }}>
                        <div className={cx('result')}>
                            <Loading />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={cx('vector_db_search')}>
                <div className={cx('main_panel')}>
                    <div style={{ padding: 20, textAlign: 'center', color: 'red' }}>
                        <h3>에러 발생</h3>
                        <p>{error}</p>
                        <div style={{ marginTop: 10, fontSize: 14, color: '#666' }}>
                            <p>가능한 해결 방법:</p>
                            <ul style={{ textAlign: 'left', display: 'inline-block' }}>
                                <li>백엔드 서버가 실행 중인지 확인하세요</li>
                                <li>서버 URL이 올바른지 확인하세요: {api.instance.defaults.baseURL}</li>
                                <li>방화벽이나 네트워크 설정을 확인하세요</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const isTopKInvalid = topK < reRanktopN;

    return (
        <div className={cx('vector_db_search')}>
            <div className={cx('main_panel')}>
                <div className={cx('flex')}>
                    <div className={cx('right')}>
                        <h1 className={cx('title')}>{tx('벡터 DB 조회', 'Vector DB search')}</h1>
                        <div className={cx('selector')}>
                            <SearchMethodSelector value={searchMode} onChange={setSearchMode} />
                            <TopKSelector
                                value={topK}
                                onChange={setTopK}
                                minValue={reRanktopN}
                                isInvalid={isTopKInvalid}
                                invalidText={tx('rerankTopN보다 크거나 같아야 합니다.', 'Must be >= rerankTopN')}
                            />
                            <RerankTopN value={reRanktopN} onChange={setReRanktopN} />
                            <UserSecurityLevelSelector value={securityLevel} onChange={setSecurityLevel} />
                            <SearchInput
                                searchType={searchType}
                                onSearchTypeChange={setSearchType}
                                onTaskTypeChange={handleTaskTypeChange}
                                onExecute={handleRagSearch}
                                onFileSearch={handleFileSearch}
                                isRagLoading={isRagLoading}
                                isTyping={isTyping}
                                onStopSearch={handleStopSearch}
                            />
                        </div>
                    </div>
                    <div className={cx('result')}>
                        <ResultDisplay
                            mode={searchType}
                            // RAG 모드에서는 검색 전에는 비어 있고, 검색 후 hits 기반 결과만 렌더
                            documents={searchType === 'rag' ? ragSearchResults : vectorFiles}
                            resultText={displayedText}
                            isRagLoading={isRagLoading}
                            ragError={ragError}
                            isTyping={isTyping}
                            enableTypingEffect={enableTypingEffect}
                            onToggleTypingEffect={() => setEnableTypingEffect(!enableTypingEffect)}
                            onDeleteFile={handleDeleteClick}
                            selectedKeys={selectedKeys}
                            onToggleSelectKey={handleToggleSelectKey}
                            allSelected={allFilesSelected}
                            onSelectAllChange={handleSelectAllFiles}
                            onDeleteSelectedFiles={handleOpenBulkDelete}
                            isBulkDeleting={isBulkDelete}
                            deletingKey={deletingKey}
                            deletingKeys={deletingKeys}
                            question={displayedQuestion}
                            isQuestionTyping={isQuestionTyping}
                            isSearchCancelled={isSearchCancelled}
                            onStopSearch={handleStopSearch}
                        />
                        <Modal isOpen={showDeleteModal} onClose={handleCancelDelete} title={tx('파일 삭제 확인', 'Confirm delete file')}>
                            <div>
                                <p style={{ fontSize: 16 }}>
                                    <strong>{fileToDelete?.fileName}</strong> [{fileToDelete?.taskType}] {tx('파일을 정말', 'Are you sure you want to')}{' '}
                                    <span style={{ color: '#e60a50', fontWeight: 'bold', display: 'inline-block' }}>{tx('삭제', 'delete')}</span>{tx('하시겠습니까?', '?')}
                                </p>
                                <button className={cx('fileDeleteCancleBtn', 'modalBtn')} onClick={handleCancelDelete} disabled={isDeletingInModal}>
                                    {tx('취소', 'Cancel')}
                                </button>
                                <button
                                    className={cx('fileDeleteBtn', 'modalBtn')}
                                    onClick={handleConfirmDelete}
                                    disabled={isDeletingInModal}
                                    aria-busy={isDeletingInModal}>
                                    {isDeletingInModal ? tx('삭제 중...', 'Deleting...') : tx('삭제', 'Delete')}
                                </button>
                            </div>
                        </Modal>

                        <Modal isOpen={showBulkDeleteModal} onClose={handleCancelBulkDelete} title={tx('파일 다중 삭제 확인', 'Confirm bulk delete')}>
                            <div>
                                <p style={{ fontSize: 16 }}>
                                    {tx('선택된', 'Selected')} <strong>{selectedKeys.size}</strong>{tx('개 파일을 정말', ' files. Are you sure you want to')}{' '}
                                    <span style={{ color: '#e60a50', fontWeight: 'bold', display: 'inline-block' }}>{tx('삭제', 'delete')}</span>{tx('하시겠습니까?', '?')}
                                </p>
                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
                                    <button className={cx('fileDeleteCancleBtn', 'modalBtn')} onClick={handleCancelBulkDelete}>
                                        {tx('취소', 'Cancel')}
                                    </button>
                                    <button
                                        className={cx('fileDeleteBtn', 'modalBtn')}
                                        onClick={handleConfirmBulkDelete}
                                        disabled={isBulkDelete}
                                        aria-busy={isBulkDelete}>
                                        {isBulkDelete ? tx('삭제 중...', 'Deleting...') : tx('삭제', 'Delete')}
                                    </button>
                                </div>
                            </div>
                        </Modal>

                        <Modal isOpen={showTopKInvalidModal} onClose={() => setShowTopKInvalidModal(false)} title={tx('설정 값 확인', 'Invalid setting')}>
                            <div>
                                <p style={{ fontSize: 14 }}>{tx('retrieverTopK는 rerankTopN보다 크거나 같아야 합니다.', 'retrieverTopK must be >= rerankTopN.')}</p>
                                <div className={cx('retrieverTopKInvalidModalContent')}>
                                    <button className={cx('retrieverTopKInvalidModalBtn')} onClick={() => setShowTopKInvalidModal(false)}>
                                        {tx('확인', 'OK')}
                                    </button>
                                </div>
                            </div>
                        </Modal>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VectorDBSearch;
