import classNames from 'classnames/bind';
import { useMemo, useState } from 'react';
import { useModelListQuery, type ModelListItem } from '~/shared/hooks/useModelListQuery';
import { useModelLoadMutation, useModelUnloadMutation, useModelDeleteMutation } from '~/shared/hooks/useModelLoadMutation';
import Modal from '~/shared/ui/Modal/Modal';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './LLMmodelMemoryUpload.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

const LLMmodelMemoryUpload = () => {
    const { tx } = useI18n();
    const [category, setCategory] = useState<'all' | 'base' | 'qna' | 'doc_gen' | 'summary'>('all');
    const [subCategory, setSubcategory] = useState<'business_trip' | 'meeting' | 'report' | undefined>(undefined);
    const { data, isLoading, isError } = useModelListQuery(category, subCategory);
    const modelLoadMutation = useModelLoadMutation();
    const modelUnloadMutation = useModelUnloadMutation();
    const modelDeleteMutation = useModelDeleteMutation();

    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [deleteTargetName, setDeleteTargetName] = useState<string | null>(null);
    const openDeleteConfirm = (modelName: string) => {
        setDeleteTargetName(modelName);
        setIsDeleteOpen(true);
    };

    const closeDeleteConfirm = () => {
        setIsDeleteOpen(false);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTargetName) return;
        try {
            await modelDeleteMutation.mutateAsync({ modelName: deleteTargetName });
            setIsDeleteOpen(false);
            setDeleteTargetName(null);
        } catch (error) {
            // 훅에서 로깅 처리
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const v = e.target.value;

        if (v === 'all') {
            setCategory('all');
            setSubcategory(undefined);
        } else if (v === 'qna') {
            setCategory('qna');
            setSubcategory(undefined);
        } else if (v === 'doc_gen') {
            setCategory('doc_gen');
            setSubcategory(undefined);
        } else if (v === 'summary') {
            setCategory('summary');
            setSubcategory(undefined);
        } else if (v === 'base') {
            setCategory('base');
            setSubcategory(undefined);
        } else if (v === 'business_trip') {
            setCategory('doc_gen');
            setSubcategory('business_trip');
        } else if (v === 'report') {
            setCategory('doc_gen');
            setSubcategory('report');
        } else if (v === 'meeting') {
            setCategory('doc_gen');
            setSubcategory('meeting');
        }
    };

    const handleLoad = async (modelName: string) => {
        try {
            await modelLoadMutation.mutateAsync({ modelName });
        } catch (error) {
            console.error('모델 로드 실패:', error);
        }
    };

    const handleUnload = async (modelName: string) => {
        try {
            await modelUnloadMutation.mutateAsync({ modelName });
        } catch (error) {
            console.error('모델 언로드 실패:', error);
        }
    };

    const list: ModelListItem[] = data || [];
    const sortedList: ModelListItem[] = useMemo(() => {
        // 이름 기준 알파벳 정렬로 순서 고정
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }, [list]);

    if (isLoading)
        return (
            <div className={cx('loadingWrapper')}>
                <Loading message={tx('모델 목록을 불러오는 중...', 'Loading model list...')} />
            </div>
        );
    if (isError) return <div style={{ padding: 16 }}>{tx('모델 목록을 불러오지 못했습니다.', 'Failed to load model list.')}</div>;

    return (
        <div className={cx('container')}>
            <h1 className={cx('title')}>{tx('LLM 모델 메모리 업로드', 'LLM model memory upload')}</h1>
            <div className={cx('descFlex')}>
                <p className={cx('desc')}>{tx('등록된 모델 목록을 조회하고 실행 할 수 있습니다. 로드 버튼을 누르면 메모리가 업로드 됩니다.', 'View and operate registered models. Press Load to upload memory.')}</p>
                <div className={cx('selectFlex')}>
                    <select className={cx('select')} value={category} onChange={handleChange}>
                        <option value="all">all</option>
                        <option value="qna">QnA</option>
                        <option value="doc_gen">{tx('문서생성', 'Doc generation')}</option>
                        <option value="summary">{tx('문서요약', 'Summarization')}</option>
                        <option value="base">base</option>
                    </select>
                    <select className={cx('select')} value={subCategory ?? ''} onChange={handleChange}>
                        <option value="">{tx('서브카테고리(선택)', 'Subcategory (optional)')}</option>
                        <option value="business_trip">{tx('출장 관련', 'Business trips')}</option>
                        <option value="meeting">{tx('회의록', 'Meeting minutes')}</option>
                        <option value="report">{tx('보고서', 'Report')}</option>
                    </select>
                </div>
            </div>

            <div className={cx('model_list')}>
                <div className={cx('list_title')}>
                    <ul>
                        <li className={cx('li_flex')}>
                            <div>{tx('모델명', 'Model')}</div>
                            <div>{tx('종류', 'Type')}</div>
                            <div>{tx('로드/언로드', 'Load/Unload')}</div>
                            <div>{tx('생성일', 'Created')}</div>
                            <div>{tx('모델 삭제', 'Delete')}</div>
                        </li>
                    </ul>
                </div>

                <div className={cx('list_model')}>
                    <ul>
                        {sortedList.map((item: ModelListItem, idx: number) => {
                            const isEven = idx % 2 === 1;
                            let typeLabel = '-';
                            //if (item.kind === 'base') typeLabel = '기본모델';
                            //else if (item.kind === 'finetuned') typeLabel = '미세 조정 모델';

                            // 기존 isMutating/라벨 계산 부분을 아래로 교체
                            const isLoadingThis =
                                (modelLoadMutation.isPending && modelLoadMutation.variables?.modelName === item.name) ||
                                (modelUnloadMutation.isPending && modelUnloadMutation.variables?.modelName === item.name);

                            let loadLabel = tx('로드', 'Load');
                            let unloadLabel = tx('언로드', 'Unload');
                            if (isLoadingThis) {
                                loadLabel = tx('처리중...', 'Processing...');
                                unloadLabel = tx('처리중...', 'Processing...');
                            }

                            return (
                                <li key={String(item.id || item.name)} className={cx('li_flex', { even: isEven })}>
                                    <div>{item.name}</div>
                                    <div>{item.isFineTuned ? tx('미세 조정 모델', 'Fine-tuned model') : tx('기본 모델', 'Base model')}</div>
                                    <div>
                                        <div className={cx('btnGroup')} aria-busy={isLoadingThis}>
                                            <button
                                                type="button"
                                                className={cx('btn', 'btnLoad', { active: item.loaded })}
                                                aria-pressed={item.loaded}
                                                onClick={() => handleLoad(item.name)}
                                                disabled={isLoadingThis || item.loaded}>
                                                {loadLabel}
                                            </button>
                                            <button
                                                type="button"
                                                className={cx('btn', 'btnUnload', { active: !item.loaded })}
                                                aria-pressed={!item.loaded}
                                                onClick={() => handleUnload(item.name)}
                                                disabled={isLoadingThis || !item.loaded}>
                                                {unloadLabel}
                                            </button>
                                        </div>
                                    </div>
                                    <div>{item.createdAt || '-'}</div>
                                    <div className={cx('cancleBtn')} onClick={() => openDeleteConfirm(item.name)}>
                                        <figure>
                                            <img src="/cancel.png" alt={tx('삭제', 'Delete')} />
                                        </figure>
                                    </div>
                                </li>
                            );
                        })}
                        {list.length === 0 && (
                            <li className={cx('li_flex')}>
                                <div>{tx('표시할 모델이 없습니다.', 'No models to display.')}</div>
                                <div />
                                <div />
                                <div />
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            <Modal isOpen={isDeleteOpen} onClose={closeDeleteConfirm} title={tx('모델 삭제', 'Delete model')} size="sm">
                <div style={{ padding: 8 }}>
                    <p style={{ marginBottom: 16, fontSize: 16 }}>
                        {deleteTargetName ? (
                            <>
                                "{deleteTargetName}" {tx('모델을 정말', 'model - are you sure you want to')}{' '}
                                <span style={{ color: '#e60a50', fontWeight: 'bold', display: 'inline-block' }}>{tx('삭제', 'delete')}</span>
                                {tx('하시겠습니까?', '?')}
                            </>
                        ) : (
                            <>
                                {tx('이 모델을 정말', 'Are you sure you want to')}{' '}
                                <span style={{ color: '#e60a50', fontWeight: 'bold', display: 'inline-block' }}>{tx('삭제', 'delete')}</span>
                                {tx('하시겠습니까?', '?')}
                            </>
                        )}
                    </p>

                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            className={cx('modalBtn', 'deleteBtn')}
                            onClick={handleConfirmDelete}
                            disabled={modelDeleteMutation.isPending}>
                            {modelDeleteMutation.isPending ? tx('삭제 중...', 'Deleting...') : tx('삭제', 'Delete')}
                        </button>
                        <button type="button" className={cx('modalBtn')} onClick={closeDeleteConfirm}>
                            {tx('취소', 'Cancel')}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default LLMmodelMemoryUpload;
