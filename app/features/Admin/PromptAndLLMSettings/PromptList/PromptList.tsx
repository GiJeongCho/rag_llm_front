import { useQueryClient } from '@tanstack/react-query';
import classNames from 'classnames/bind';
import { useMemo, useState } from 'react';
import api from '~/api';
import Modal from '~/shared/ui/Modal/Modal';
import { useListPrompts } from '../hooks/usePromptMutations';
import styles from './PromptList.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type Props = {
    category?: string; // CHANGED: allow caller to specify category (e.g., 'doc_gen')
    enabled?: boolean; // if false, do not fetch API (useful when list UI is closed)
    templates?: Array<{
        id: number | string;
        name: string;
        systemPrompt: string;
        userPrompt?: string | null;
        variables?: Array<{ type: string; key: string; description: string; value?: string | null }>;
    }>;
    onSelect?: (template: NonNullable<Props['templates']>[number]) => void;
    onAdd?: () => void;
    onClose?: () => void;
};

const PromptList = ({ category, templates, onSelect, onAdd, onClose, enabled }: Props) => {
    const { tx } = useI18n();
    // Normalize category for API (map common UI values to backend expected keys)
    const normalizedCategory = (category ?? 'doc_gen') && String(category ?? 'doc_gen');
    const apiCategory = (() => {
        const c = String(normalizedCategory).trim().toLowerCase();
        if (c === 'qna' || c === 'qa') return 'qna';
        if (c === 'doc_gen' || c === '문서생성') return 'doc_gen';
        if (c === 'summary' || c === '문서요약') return 'summary';
        return category ?? 'doc_gen';
    })();

    // 기존 프롬프트 API 목록은 유지하되, 템플릿이 주어지면 그걸 우선 사용
    // enabled: only fetch when caller allows (and templates not provided)
    const { data } = useListPrompts(apiCategory, null, typeof enabled === 'undefined' ? !templates : enabled && !templates);
    const apiItems = useMemo(() => (Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : []), [data]);
    const [dummy, setDummy] = useState<any[] | null>(() => {
        // CHANGED: only keep dummy templates for doc_gen category
        return apiCategory === 'doc_gen'
            ? [{ id: 'dummy-1', title: '기본 프롬프트', updatedAt: new Date().toISOString(), systemPrompt: '' }]
            : null;
    });

    const itemsToRender: any[] = useMemo(() => {
        if (templates && templates.length > 0) return templates;
        if (apiItems.length > 0) return apiItems;
        return dummy ?? [];
    }, [templates, apiItems, dummy]);

    const [toDeleteId, setToDeleteId] = useState<string | number | null>(null);
    const qc = useQueryClient();

    return (
        <div className={cx('wrap')}>
            <div className={cx('header')}>
                <h2 className={cx('title')}>{tx('시스템 프롬프트 목록', 'System prompt list')}</h2>
                <div>
                    {onAdd && (
                        <button type="button" className={cx('button')} onClick={onAdd}>
                            <span className={cx('icon', 'iconAdd')} />
                            <span>{tx('프롬프트 추가', 'Add prompt')}</span>
                        </button>
                    )}
                    {onClose && (
                        <button type="button" className={cx('button')} onClick={onClose}>
                            {tx('닫기', 'Close')}
                        </button>
                    )}
                </div>
            </div>

            {itemsToRender.length === 0 ? (
                <div className={cx('empty')}>{tx('등록된 프롬프트가 없습니다.', 'No prompts registered.')}</div>
            ) : (
                <ul className={cx('list')}>
                    {itemsToRender.map((p: any) => {
                        const preview = (p.systemPrompt || '').split('\n')[0];
                        const clickable = Boolean(onSelect);
                        return (
                            <li key={p.id} className={cx('item')}>
                                {clickable ? (
                                    <button type="button" className={cx('item_btn')} onClick={() => onSelect && onSelect(p)}>
                                        <div className={cx('meta')}>
                                            <div className={cx('name')}>{p.title || p.name || tx(`프롬프트 #${p.id}`, `Prompt #${p.id}`)}</div>
                                            <div className={cx('sub')}>{preview}</div>
                                        </div>
                                    </button>
                                ) : (
                                    <div className={cx('meta')}>
                                        <div className={cx('name')}>{p.title || p.name || tx(`프롬프트 #${p.id}`, `Prompt #${p.id}`)}</div>
                                        <div className={cx('sub')}>{preview}</div>
                                    </div>
                                )}
                                <div className={cx('row_actions')}>
                                    <button
                                        type="button"
                                        className={cx('cellDelete')}
                                        aria-label={tx('삭제', 'Delete')}
                                        onClick={() => setToDeleteId(p.id)}>
                                        <span className={cx('deleteIcon')} />
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            <Modal isOpen={toDeleteId !== null} onClose={() => setToDeleteId(null)} title={tx('삭제 확인', 'Confirm deletion')} size="sm">
                <div style={{ paddingTop: 8, fontSize: 16 }}>
                    {tx('정말', 'Are you sure you want to')}{' '}
                    <span style={{ color: '#e60a50', fontWeight: 'bold', display: "inline-block" }}>{tx('삭제', 'delete')}</span>
                    {tx('하시겠습니까?', '?')}
                </div>
                <div className={cx('modalBtn')} style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button type="button" className={cx('small_btn')} onClick={() => setToDeleteId(null)}>
                        {tx('취소', 'Cancel')}
                    </button>
                    <button
                        type="button"
                        className={cx('small_btn', 'danger')}
                        onClick={async () => {
                            if (toDeleteId === null) return;
                            try {
                                if (String(toDeleteId).startsWith('dummy-')) {
                                    setDummy(prev => (prev ? prev.filter(x => String(x.id) !== String(toDeleteId)) : prev));
                                } else {
                                    const idNum = Number(toDeleteId);
                                    if (Number.isFinite(idNum)) {
                                        if (apiCategory === 'qna') {
                                            await api.v1.deleteQnaTemplateRouteV1QnaTemplateTemplateIdDelete(idNum);
                                            await qc.invalidateQueries({ queryKey: ['templates', 'qna', 'all'] });
                                        } else if (apiCategory === 'summary') {
                                            await api.v1.deleteSummaryTemplateRouteV1SummaryTemplateTemplateIdDelete(idNum);
                                            await qc.invalidateQueries({ queryKey: ['templates', 'summary', 'all'] });
                                        } else if (apiCategory === 'doc_gen') {
                                            await api.v1.deleteDocGenPromptV1DocGenTemplateTemplateIdDelete(idNum);
                                            await qc.invalidateQueries({ queryKey: ['templates', 'doc_gen', 'all'] });
                                        }
                                    }
                                }
                            } finally {
                                setToDeleteId(null);
                            }
                        }}>
                        {tx('삭제', 'Delete')}
                    </button>
                    {/* <button type="button" className={cx("cellDelete")} aria-label="삭제" onClick={async () => {
            if (toDeleteId === null) return;
            try {
              if (String(toDeleteId).startsWith("dummy-")) {
                setDummy((prev) => prev.filter((x) => String(x.id) !== String(toDeleteId)));
              } else {
                await del.mutateAsync(toDeleteId);
              }
            } finally {
              setToDeleteId(null);
            }
          }}>
            <span className={cx("deleteIcon")} />
          </button> */}
                </div>
            </Modal>
        </div>
    );
};

export default PromptList;
