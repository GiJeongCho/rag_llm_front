import classNames from 'classnames/bind';
import { useMemo, useState } from 'react';
import { useModelListQuery, type ModelListItem } from '~/shared/hooks/useModelListQuery';
import { useModelLoadMutation, useModelUnloadMutation } from '~/shared/hooks/useModelLoadMutation';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './LLMmodelMemoryUpload.module.scss';

const cx = classNames.bind(styles);

const LLMmodelMemoryUpload = () => {
    const [category, setCategory] = useState<'all' | 'base' | 'qa' | 'doc_gen' | 'summary'>('all');
    const [subCategory, setSubcategory] = useState<'business_trip' | 'meeting' | 'report' | undefined>(undefined);
    const { data, isLoading, isError } = useModelListQuery(category, subCategory);
    const modelLoadMutation = useModelLoadMutation();
    const modelUnloadMutation = useModelUnloadMutation();

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const v = e.target.value;

        if (v === 'all') {
            setCategory('all');
            setSubcategory(undefined);
        } else if (v === 'qa') {
            setCategory('qa');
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

    const handleLoadToggle = async (modelName: string, isLoaded: boolean) => {
        try {
            if (isLoaded) {
                await modelUnloadMutation.mutateAsync({ modelName });
            } else {
                await modelLoadMutation.mutateAsync({ modelName });
            }
        } catch (error) {
            console.error('모델 로드/언로드 실패:', error);
        }
    };

    const list: ModelListItem[] = data || [];
    const sortedList: ModelListItem[] = useMemo(() => {
        // 이름 기준 알파벳 정렬로 순서 고정
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }, [list]);

    if (isLoading)
        return (
            <div className={cx("loadingWrapper")}>
                <Loading message="모델 목록을 불러오는 중..." />
            </div>
        );
    if (isError) return <div style={{ padding: 16 }}>모델 목록을 불러오지 못했습니다.</div>;

    return (
        <div className={cx('container')}>
            <h1 className={cx('title')}>LLM 모델 메모리 업로드</h1>
            <div className={cx('descFlex')}>
                <p className={cx('desc')}>등록된 모델 목록을 조회하고 실행 할 수 있습니다. 로드 버튼을 누르면 메모리가 업로드 됩니다.</p>
                <select className={cx('select')} value={category} onChange={handleChange}>
                    <option value="all">all</option>
                    <option value="qa">QnA</option>
                    <option value="doc_gen">문서생성</option>
                    <option value="summary">문서요약</option>
                    <option value="base">base</option>
                </select>
                <select
                    className={cx("select")}
                    value={subCategory ?? ""}
                    onChange={handleChange}
                >
                    <option value="">서브카테고리(선택)</option>
                    <option value="business_trip">출장 관련</option>
                    <option value="meeting">회의록</option>
                    <option value="report">보고서</option>
                </select>
            </div>

            <div className={cx('model_list')}>
                <div className={cx('list_title')}>
                    <ul>
                        <li className={cx('li_flex')}>
                            <div>모델명</div>
                            <div>종류</div>
                            <div>로드/언로드</div>
                            <div>생성일</div>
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

                            // 버튼 라벨은 현재 상태 표시
                            const statusLabel = item.loaded ? '언로드' : '로드';

                            return (
                                <li key={String(item.id || item.name)} className={cx('li_flex', { even: isEven })}>
                                    <div>{item.name}</div>
                                    <div>{category === 'all' ? '기본모델' : '미세 조정 모델'}</div>
                                    <div>
                                        <button
                                            className={cx('btn')}
                                            onClick={() => handleLoadToggle(item.name, item.loaded)}
                                            disabled={modelLoadMutation.isPending || modelUnloadMutation.isPending}>
                                            {modelLoadMutation.isPending || modelUnloadMutation.isPending ? '처리중...' : statusLabel}
                                        </button>
                                    </div>
                                    <div>{item.createdAt || '-'}</div>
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
        </div>
    );
};

export default LLMmodelMemoryUpload;
