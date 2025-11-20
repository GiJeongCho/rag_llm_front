import classNames from 'classnames/bind';
import { useMemo, useState } from 'react';
import { useModelListQuery, type ModelListItem } from '~/shared/hooks/useModelListQuery';
import { useModelLoadMutation, useModelUnloadMutation, useModelDeleteMutation } from '~/shared/hooks/useModelLoadMutation';
import Modal from '~/shared/ui/Modal/Modal';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './LLMmodelMemoryUpload.module.scss';

const cx = classNames.bind(styles);

const LLMmodelMemoryUpload = () => {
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
                <Loading message="모델 목록을 불러오는 중..." />
            </div>
        );
    if (isError) return <div style={{ padding: 16 }}>모델 목록을 불러오지 못했습니다.</div>;

    return (
        <div className={cx('container')}>
            <h1 className={cx('title')}>LLM 모델 메모리 업로드</h1>
            <div className={cx('descFlex')}>
                <p className={cx('desc')}>등록된 모델 목록을 조회하고 실행 할 수 있습니다. 로드 버튼을 누르면 메모리가 업로드 됩니다.</p>
                <div className={cx('selectFlex')}>
                    <select className={cx('select')} value={category} onChange={handleChange}>
                        <option value="all">all</option>
                        <option value="qna">QnA</option>
                        <option value="doc_gen">문서생성</option>
                        <option value="summary">문서요약</option>
                        <option value="base">base</option>
                    </select>
                    <select className={cx('select')} value={subCategory ?? ''} onChange={handleChange}>
                        <option value="">서브카테고리(선택)</option>
                        <option value="business_trip">출장 관련</option>
                        <option value="meeting">회의록</option>
                        <option value="report">보고서</option>
                    </select>
                </div>
            </div>

            <div className={cx('model_list')}>
                <div className={cx('list_title')}>
                    <ul>
                        <li className={cx('li_flex')}>
                            <div>모델명</div>
                            <div>종류</div>
                            <div>로드/언로드</div>
                            <div>생성일</div>
                            <div>모델 삭제</div>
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

                            let loadLabel = '로드';
                            let unloadLabel = '언로드';
                            if (isLoadingThis) {
                                loadLabel = '처리중...';
                                unloadLabel = '처리중...';
                            }

                            return (
                                <li key={String(item.id || item.name)} className={cx('li_flex', { even: isEven })}>
                                    <div>{item.name}</div>
                                    <div>{item.isFineTuned ? '미세 조정 모델' : '기본 모델'}</div>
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
                                            <img src="/cancel.png" alt="삭제" />
                                        </figure>
                                    </div>
                                </li>
                            );
                        })}
                        {list.length === 0 && (
                            <li className={cx('li_flex')}>
                                <div>표시할 모델이 없습니다.</div>
                                <div />
                                <div />
                                <div />
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            <Modal isOpen={isDeleteOpen} onClose={closeDeleteConfirm} title="모델 삭제" size="sm">
                <div style={{ padding: 8 }}>
                    <p style={{ marginBottom: 16, fontSize: 16 }}>
                        {deleteTargetName ? (
                            <>
                                "{deleteTargetName}" 모델을 정말{' '}
                                <span style={{ color: '#e60a50', fontWeight: 'bold', display: 'inline-block' }}>삭제</span>
                                하시겠습니까?
                            </>
                        ) : (
                            <>
                                이 모델을 정말 <span style={{ color: '#e60a50', fontWeight: 'bold', display: 'inline-block' }}>삭제</span>
                                하시겠습니까?
                            </>
                        )}
                    </p>

                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            className={cx('modalBtn', 'deleteBtn')}
                            onClick={handleConfirmDelete}
                            disabled={modelDeleteMutation.isPending}>
                            {modelDeleteMutation.isPending ? '삭제 중...' : '삭제'}
                        </button>
                        <button type="button" className={cx('modalBtn')} onClick={closeDeleteConfirm}>
                            취소
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default LLMmodelMemoryUpload;
