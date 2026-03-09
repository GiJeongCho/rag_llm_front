import { useQueryClient } from '@tanstack/react-query';
import classNames from 'classnames/bind';
import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './PromptAndLLMSettings.module.scss';

import api from '~/api';
import type { RoutersPromptTemplateDocGenTemplatesVariableItemType as VariableItemOutputType } from '~/api/api';
import Modal from '~/shared/ui/Modal/Modal';
import type { LabelItem } from './Labels/Labels';
import Labels from './Labels/Labels';
import Model from './Model/Model';
import PromptList from './PromptList/PromptList';
import SubTaskSelector from './SubTaskSelector/SubTaskSelector';
import SystemPromptSettings from './SystemPromptSettings/SystemPromptSettings';
import TaskSelector from './TaskSelector/TaskSelector';
import { useCreatePrompt, useListPrompts } from './hooks/usePromptMutations';
import { useDocGenTemplatesAll, useQaTemplatesAll, useSummaryTemplatesAll } from './hooks/useTemplateQueries';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

// type 추가
const initialItemsFor = (subTask: string, tx: (ko: string, en: string) => string): LabelItem[] => {
    if (subTask === '출장계획서' || subTask === 'business_trip') {
        return [
            { name: tx('제목', 'Title'), value: '', type: 'text' },
            { name: tx('일정', 'Schedule'), value: '', type: 'date-range' },
            { name: tx('작성자', 'Writer'), value: '', type: 'text' },
            { name: tx('출장지', 'Destination'), value: '', type: 'text' },
            { name: tx('내용 및 요청 사항', 'Content and request'), value: '', multiline: true, type: 'textarea' },
        ];
    }
    if (subTask === '보고서' || subTask === 'report') {
        return [
            { name: tx('제목', 'Title'), value: '', type: 'text' },
            { name: tx('보고 일시', 'Report date'), value: '', type: 'date-range' },
            { name: tx('작성자', 'Writer'), value: '', type: 'text' },
            { name: tx('내용 및 요청사항', 'Content and request'), value: '', multiline: true, type: 'textarea' },
        ];
    }
    if (subTask === '회의록' || subTask === 'meeting') {
        return [
            { name: tx('제목', 'Title'), value: '', type: 'text' },
            { name: tx('회의일시', 'Meeting date'), value: '', type: 'date-range' },
            { name: tx('작성자', 'Writer'), value: '', type: 'text' },
            { name: tx('참여자', 'Participants'), value: '', type: 'text' },
            { name: tx('내용 및 요청 사항', 'Content and request'), value: '', multiline: true, type: 'textarea' },
        ];
    }
    return [];
};

const mapSubtaskToCode = (label: string): string | null => {
    if (label === 'business_trip' || label === '출장계획서') return 'business_trip';
    if (label === 'report' || label === '보고서') return 'report';
    if (label === 'meeting' || label === '회의록') return 'meeting';
    return null;
};

const PromptAndLLMSettings = () => {
    const { lang, tx } = useI18n();
    // 기본값을 QnA로 설정하여 새로고침 시 선택 상태와 내부 상태가 일치하도록 함
    const [task, setTask] = useState('QnA');
    const [subTask, setSubTask] = useState('');
    const [model, setModel] = useState('');

    const [items, setItems] = useState<LabelItem[]>([]);
    const [showList, setShowList] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
    const [isUnsavedConfirmOpen, setIsUnsavedConfirmOpen] = useState(false);
    const [isFreshPrompt, setIsFreshPrompt] = useState(false);
    const [systemPromptDraft, setSystemPromptDraft] = useState<string>('');
    const [saving, setSaving] = useState<boolean>(false);
    const savingRef = useRef(false);
    const queryClient = useQueryClient();
    const [isSubTaskRequiredOpen, setIsSubTaskRequiredOpen] = useState(false);
    const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);
    const [isEmptyInputOpen, setIsEmptyInputOpen] = useState(false);
    const [pendingSubTask, setPendingSubTask] = useState<string | null>(null);
    const [pendingOpenList, setPendingOpenList] = useState<boolean>(false);
    const [pendingTask, setPendingTask] = useState<string | null>(null);
    const [baseline, setBaseline] = useState<{ system: string; user: string; items: LabelItem[] }>({
        system: '',
        user: '',
        items: [],
    });

    const normalizeItems = (arr: LabelItem[]) => {
        return arr.map(it => ({
            name: it.name,
            value: (it.value ?? '').trim(),
            type: it.type ?? 'text',
            description: (it.description ?? '').trim(),
        }));
    };

    const isEqualItems = (a: LabelItem[], b: LabelItem[]) => {
        const na = normalizeItems(a).sort((x, y) => x.name.localeCompare(y.name));
        const nb = normalizeItems(b).sort((x, y) => x.name.localeCompare(y.name));
        return JSON.stringify(na) === JSON.stringify(nb);
    };

    const hasUnsavedChanges = () => {
        const sys = (systemPromptDraft || '').trim();
        const usr = (docPrompt || '').trim();
        if (sys !== (baseline.system || '')) return true;
        if (usr !== (baseline.user || '')) return true;
        if (!isEqualItems(items, baseline.items)) return true;
        return false;
    };

    const handleChangeSubTask = (value: string) => {
        if (showList) {
            setSubTask(value);
            setSelectedTemplate(null);
            return;
        }
        if (hasUnsavedChanges()) {
            setPendingSubTask(value);
            setIsUnsavedConfirmOpen(true);
            return;
        }
        setSubTask(value);
        setSelectedTemplate(null);
        const nextItems = initialItemsFor(value, tx);
        setItems(nextItems);
        setIsFreshPrompt(true);
        setSystemPromptDraft('');
        setDocPrompt('');
        setBaseline({ system: '', user: '', items: nextItems });
    };

    const handleChangeTask = (value: string) => {
        if (hasUnsavedChanges()) {
            setPendingTask(value);
            if (showList) setPendingOpenList(true);
            setIsUnsavedConfirmOpen(true);
            return;
        }
        setTask(value);
        setSelectedTemplate(null);
        setSubTask('');
        let nextItems: LabelItem[] = [];
        if (value === 'doc_gen') nextItems = initialItemsFor('', tx);
        setItems(nextItems);
        setIsFreshPrompt(true);
        setSystemPromptDraft('');
        setDocPrompt('');
        setBaseline({ system: '', user: '', items: nextItems });
    };

    const onItemChange = (name: string, value: string) => {
        setItems(prev => prev.map(it => (it.name === name ? { ...it, value } : it)));
    };

    const onChangeDescription = (name: string, desc: string) => {
        setItems(prev => prev.map(it => (it.name === name ? { ...it, description: desc } : it)));
    };

    const onChangeType = (name: string, type?: LabelItem['type']) => {
        setItems(prev => prev.map(it => (it.name === name ? { ...it, type } : it)));
    };

    const onDelete = (name: string) => {
        setItems(prev => prev.filter(it => it.name !== name));
    };

    // NOTE: system prompt should come from selected/template or user draft.
    // Labels (items) are mapped into `docPrompt` (user prompt) and must not populate system prompt.

    let normalizedTask = '';
    if (task) {
        normalizedTask = task.replace(/\s/g, '');
    }
    const isDocGen = task === 'doc_gen' || normalizedTask === '문서생성';
    const showSubTask = isDocGen;
    let category = task;
    if (isDocGen) {
        category = 'doc_gen';
    }
    const subtaskCode = mapSubtaskToCode(subTask) ?? null;
    // doc_gen 카테고리는 백엔드 admin/llm/prompts 엔드포인트가 깨져 있어 호출 비활성화
    const { data: promptList } = useListPrompts('doc_gen', subtaskCode, false);
    const docEnabled = isDocGen;
    const qaEnabled = category === 'QnA' || category === 'qna';
    const summaryEnabled = category === 'summary';
    // 템플릿/시스템 프롬프트는 목록 UI를 연 경우에만 로드하도록 함
    const { data: docGenTemplates } = useDocGenTemplatesAll(docEnabled && showList);
    const { data: qaTemplates } = useQaTemplatesAll(qaEnabled && showList);
    const { data: summaryTemplates } = useSummaryTemplatesAll(summaryEnabled && showList);

    // API 템플릿을 현재 선택과 매칭
    const activeTemplate = useMemo(() => {
        // 목록이 닫혀 있을 때는 캐시된 템플릿으로 자동 선택되지 않도록 방지
        if (!showList) return undefined;

        if (isDocGen) {
            // 서브태스크 이름/코드로 템플릿 선택 (name 매칭)
            const name = subTask || '';
            const list = docGenTemplates?.templates ?? [];
            return list.find(t => t.name === name || t.name === mapSubtaskToCode(name));
        }
        if (category === 'QnA' || category === 'qna') {
            const list = qaTemplates?.templates ?? [];
            return list[0];
        }
        if (category === 'summary') {
            const list = summaryTemplates?.templates ?? [];
            return list[0];
        }
        return undefined;
    }, [showList, isDocGen, subTask, docGenTemplates, category, qaTemplates, summaryTemplates]);

    // 시스템/유저 프리뷰 텍스트: 선택된 템플릿 우선 (snake/camel 모두 수용)
    const systemPromptPreview = isFreshPrompt
        ? ''
        : selectedTemplate?.systemPrompt ??
          (selectedTemplate as any)?.system_prompt ??
          activeTemplate?.systemPrompt ??
          (activeTemplate as any)?.system_prompt ??
          '';
    const userPromptPreview = isFreshPrompt
        ? ''
        : selectedTemplate?.userPrompt ?? (selectedTemplate as any)?.user_prompt ?? activeTemplate?.userPrompt ?? (activeTemplate as any)?.user_prompt ?? '';
    const [docPrompt, setDocPrompt] = useState<string>('');

    // 유저 프롬프트 초기화: 템플릿에 userPrompt가 있고 현재 비어있다면 템플릿 값으로 초기화
    useEffect(() => {
        if (!isDocGen) return;
        const preview = (userPromptPreview || '').trim();
        const isEmpty = !docPrompt || docPrompt.trim().length === 0;
        if (preview.length > 0 && isEmpty) {
            setDocPrompt(preview);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userPromptPreview, isDocGen]);

    // 라벨 → 유저 프롬프트 자동 동기화: 템플릿에 userPrompt가 명시된 경우에는 덮어쓰지 않음
    useEffect(() => {
        if (!isDocGen) return;
        const hasTemplateUserPrompt = Boolean((userPromptPreview || '').trim());
        if (hasTemplateUserPrompt && !isFreshPrompt) return;
        const lines = items.filter(it => it.value !== undefined && String(it.value).trim().length > 0).map(it => `${it.name}: ${it.value}`);
        setDocPrompt(lines.join('\n'));
    }, [items, isDocGen, userPromptPreview, isFreshPrompt]);

    const mapVariablesToLabels = (vars: VariableItemOutputType[] | undefined): LabelItem[] => {
        if (!vars || !Array.isArray(vars)) return [];
        const typeMap: Record<string, LabelItem['type']> = {
            text: 'text',
            textarea: 'textarea',
            date: 'date',
            datetime: 'date',
            number: 'number',
            daterange: 'date-range',
        };
        const mapped = vars.map((v, i) => {
            const key = v?.key ?? `var_${i}`;
            const t = typeMap[String(v?.type ?? 'text')] ?? 'text';
            return {
                name: key,
                value: v?.value ?? '',
                description: v?.description ?? '',
                type: t,
            };
        });
        const hasContent = mapped.some(m => m.name === '내용 및 요청 사항' || m.name === '내용 및 요청사항');
        if (!hasContent) mapped.push({ name: '내용 및 요청 사항', value: '', type: 'textarea', description: '' });
        return mapped;
    };
    const koreanNameFor = (sub: string): string => {
        if (sub === 'business_trip' || sub === '출장계획서') return '출장계획서';
        if (sub === 'meeting' || sub === '회의록') return '회의록';
        if (sub === 'report' || sub === '보고서') return '보고서';
        return sub || '';
    };

    // 레이블 자동 채우기 (doc_gen 변수 -> Labels) - 선택된 템플릿이 없을 때만 활성 템플릿 기반으로 세팅
    useEffect(() => {
        if (!isDocGen) return;
        if (selectedTemplate) return;
        if (isFreshPrompt) return; // 새 프롬프트 모드에서는 자동 채우기 방지
        const doc = activeTemplate as any;
        if (!doc || !('variables' in (doc as any))) return;
        const vars = (doc as any).variables as VariableItemOutputType[];
        if (!Array.isArray(vars)) return;
        const typeMap: Record<string, LabelItem['type']> = {
            text: 'text',
            textarea: 'textarea',
            date: 'date',
            datetime: 'date',
            number: 'number',
            daterange: 'date-range',
        };
        const mapped: LabelItem[] = vars.map((v, i) => {
            const key = v?.key ?? `var_${i}`;
            const t = typeMap[String(v?.type ?? 'text')] ?? 'text';
            return { name: key, value: v?.value ?? '', description: v?.description ?? '', type: t } as LabelItem;
        });
        const hasContent = mapped.some(m => m.name === '내용 및 요청 사항' || m.name === '내용 및 요청사항');
        if (!hasContent) {
            mapped.push({ name: '내용 및 요청 사항', value: '', type: 'textarea' });
        }
        if (mapped.length > 0) setItems(mapped);
    }, [isDocGen, activeTemplate, selectedTemplate, isFreshPrompt]);

    // 태스크가 문서생성이 아닌 경우 선택 템플릿 초기화
    // useEffect(() => {
    //     if (!isDocGen && selectedTemplate) {
    //         setSelectedTemplate(null);
    //     }
    // }, [isDocGen, selectedTemplate]);
    // const createPrompt = useCreatePrompt('doc_gen', subtaskCode);

    // PromptList에 전달할 템플릿: 로딩중이거나 없다면 undefined로 전달하여
    // PromptList가 자체적으로 API를 호출하도록 함(빈 배열을 전달하면 호출이 비활성화됨).
    const templatesToPass = isDocGen
        ? docGenTemplates?.templates ?? undefined
        : category === 'summary'
        ? summaryTemplates?.templates ?? undefined
        : qaTemplates?.templates ?? undefined;

    // 현재 선택된 태스크/세부태스크에 맞춰 목록 필터링 (doc_gen만 세부태스크 기준 필터)
    const filteredTemplates = useMemo(() => {
        if (!templatesToPass) return undefined;
        if (!isDocGen) return templatesToPass;
        const name = subTask || '';
        const isUnset = name.trim().length === 0 || /선택/.test(name);
        if (isUnset) return templatesToPass; // 세부테스크 미선택 시 전체 목록
        const code = mapSubtaskToCode(name);
        return templatesToPass.filter((t: any) => t?.name === name || t?.name === code);
    }, [templatesToPass, isDocGen, subTask]);

    // Normalize templates so required fields (name, systemPrompt) are non-undefined for PromptList
    const normalizedTemplates = filteredTemplates?.map((t: any) => {
        const vars = Array.isArray(t?.variables)
            ? t.variables.map((v: any) => ({
                  type: (v?.type as string) ?? 'text',
                  key: (v?.key as string) ?? '',
                  description: v?.description ?? '',
                  value: v?.value ?? '',
              }))
            : undefined;
        return {
            id: t?.id ?? `tpl_${Math.random().toString(36).slice(2, 8)}`,
            name: t?.name ?? `템플릿 ${t?.id ?? '?'}`,
            systemPrompt: t?.systemPrompt ?? (t as any)?.system_prompt ?? '',
            userPrompt: t?.userPrompt ?? (t as any)?.user_prompt ?? null,
            variables: vars,
        };
    }) as
        | undefined
        | Array<{
              id: string | number;
              name: string;
              systemPrompt: string;
              userPrompt?: string | null;
              variables?: Array<{ type: string; key: string; description: string; value?: string | null }>;
          }>;

    // 기본 라벨명 → 키 매핑
    const labelKeyFromName = (name: string): 'title' | 'schedule' | 'writer' | 'destination' | 'participants' | 'content' | null => {
        const n = String(name).trim();
        if (n === '제목' || n === 'Title') return 'title';
        if (n === '일정' || n === 'Schedule' || n === '보고 일시' || n === 'Report date' || n === '회의일시' || n === 'Meeting date') return 'schedule';
        if (n === '작성자' || n === 'Writer') return 'writer';
        if (n === '출장지' || n === 'Destination') return 'destination';
        if (n === '참여자' || n === 'Participants') return 'participants';
        if (n === '내용 및 요청 사항' || n === '내용 및 요청사항' || n === 'Content and request') return 'content';
        return null;
    };

    // 키 → 현재 언어 라벨명
    const nameFromKey = (key: ReturnType<typeof labelKeyFromName>, subTask: string) => {
        if (!key) return '';
        if (key === 'title') return tx('제목', 'Title');
        if (key === 'schedule') {
            if (subTask === '보고서' || subTask === 'report') return tx('보고 일시', 'Report date');
            if (subTask === '회의록' || subTask === 'meeting') return tx('회의일시', 'Meeting date');
            return tx('일정', 'Schedule');
        }
        if (key === 'writer') return tx('작성자', 'Writer');
        if (key === 'destination') return tx('출장지', 'Destination');
        if (key === 'participants') return tx('참여자', 'Participants');
        if (key === 'content') return tx('내용 및 요청 사항', 'Content and request');
        return '';
    };

    // 언어 변경 시 기본 라벨만 재라벨링
    useEffect(() => {
        if (!isDocGen) return;
        setItems(prev => {
            return prev.map(it => {
                const key = labelKeyFromName(it.name);
                if (!key) return it; // 커스텀 라벨은 유지
                const nextName = nameFromKey(key, subTask);
                if (!nextName || nextName === it.name) return it;
                return { ...it, name: nextName };
            });
        });
    }, [lang, isDocGen, subTask]);

    return (
        <div className={cx('container')}>
            <h1>{tx('프롬프트 및 LLM 서비스 설정', 'Prompt & LLM service settings')}</h1>

            <div>
                <label className={cx('LLMlabel')}>{tx('LLM 서비스 설정', 'LLM service settings')}</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    <TaskSelector task={task} setTask={handleChangeTask} />
                    {showSubTask && <SubTaskSelector subTask={subTask} setSubTask={handleChangeSubTask} />}
                    <Model category={String(category)} model={model} setModel={setModel} />
                </div>
            </div>

            <div className={cx('promptSection')}>
                {!showList ? (
                    <div>
                        {(isDocGen || selectedTemplate) && (
                            <div className={cx('templateBadge')}>
                                <span className={cx('badge')}>{koreanNameFor(selectedTemplate?.name || subTask)}</span>
                            </div>
                        )}
                        <div className={cx('promptSetting')}>
                            <SystemPromptSettings
                                value={systemPromptDraft || ''}
                                onShowList={() => {
                                    if (hasUnsavedChanges()) {
                                        setPendingOpenList(true);
                                        setIsUnsavedConfirmOpen(true);
                                        return;
                                    }
                                    setShowList(true);
                                }}
                                readOnly={false}
                                systemPromptPreview={systemPromptPreview}
                                templateBadgeLabel={koreanNameFor(selectedTemplate?.name || subTask)}
                                onChangeText={t => setSystemPromptDraft(t)}
                                isFresh={isFreshPrompt}
                                showPreview={!!systemPromptPreview}
                                docPromptValue={docPrompt}
                                onChangeDocPrompt={setDocPrompt}
                            />
                        </div>
                        {isDocGen && items.length > 0 && (
                            <Labels
                                items={items}
                                onChange={onItemChange}
                                onDelete={onDelete}
                                onChangeType={onChangeType}
                                onChangeDescription={onChangeDescription}
                                onAddLabel={label => {
                                    setItems(prev => [...prev, label]);
                                }}
                                onRename={(prevName, nextName) => {
                                    if (prevName === '내용 및 요청 사항' || prevName === '내용 및 요청사항') return;
                                    setItems(prev => prev.map(it => (it.name === prevName ? { ...it, name: nextName } : it)));
                                }}
                            />
                        )}
                    </div>
                ) : (
                    <PromptList
                        category={category}
                        templates={normalizedTemplates}
                        enabled={false}
                        onSelect={tpl => {
                            setSelectedTemplate(tpl);
                            setIsFreshPrompt(false);
                            const sys = String((tpl as any)?.systemPrompt ?? (tpl as any)?.system_prompt ?? '');
                            const usr = String((tpl as any)?.userPrompt ?? (tpl as any)?.user_prompt ?? '');
                            setSystemPromptDraft(sys);
                            setDocPrompt(usr);

                            let mapped: LabelItem[] = [];
                            if ((tpl as any).variables && Array.isArray((tpl as any).variables)) {
                                const vars = (tpl as any).variables as VariableItemOutputType[];
                                const typeMap: Record<string, LabelItem['type']> = {
                                    text: 'text',
                                    textarea: 'textarea',
                                    date: 'date',
                                    number: 'number',
                                    datetime: 'date',
                                    daterange: 'date-range',
                                };
                                mapped = vars.map((v, i) => {
                                    const key = v?.key ?? `var_${i}`;
                                    const t = typeMap[String(v?.type ?? 'text')] ?? 'text';
                                    return { name: key, value: v?.value ?? '', description: v?.description ?? '', type: t } as LabelItem;
                                });
                                const hasContent = mapped.some(m => m.name === '내용 및 요청 사항' || m.name === '내용 및 요청사항');
                                if (!hasContent) mapped.push({ name: '내용 및 요청 사항', value: '', type: 'textarea' });
                            }
                            setItems(mapped);
                            setBaseline({ system: sys, user: usr, items: mapped });
                            setShowList(false);
                        }}
                        onClose={() => setShowList(false)}
                    />
                )}

                {!showList && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            className={cx('newPrompt')}
                            onClick={() => {
                                if (hasUnsavedChanges()) {
                                    setIsUnsavedConfirmOpen(true);
                                    return;
                                }
                                setSelectedTemplate(null);
                                let nextItems: LabelItem[] = [];
                                if (isDocGen) {
                                    const src: any = activeTemplate;
                                    if (src && Array.isArray(src?.variables)) {
                                        const base = mapVariablesToLabels(src.variables as VariableItemOutputType[]);
                                        nextItems = base.map(it => ({ ...it, value: '' }));
                                        setItems(nextItems);
                                    } else {
                                        nextItems = initialItemsFor(subTask, tx);
                                        setItems(nextItems);
                                    }
                                } else {
                                    setItems([]);
                                }
                                setIsFreshPrompt(true);
                                setSystemPromptDraft('');
                                setDocPrompt('');
                                setBaseline({ system: '', user: '', items: nextItems });
                            }}>
                            {tx('새 프롬프트', 'New prompt')}
                        </button>
                        <button
                            className={cx('saveBtn')}
                            disabled={saving}
                            onClick={async () => {
                                if (savingRef.current) return;
                                savingRef.current = true;
                                try {
                                    setSaving(true);
                                    const systemPrompt = (systemPromptDraft || systemPromptPreview || '').trim();
                                    const userPrompt = (docPrompt || '').trim();

                                    const isQa = category === 'QnA' || category === 'qna';
                                    const isSummary = category === 'summary';
                                    const isDocGen = category === 'doc_gen';
                                    const selectedIdCandidate = isFreshPrompt
                                        ? undefined
                                        : (selectedTemplate && (selectedTemplate as any).id) ?? (activeTemplate && (activeTemplate as any).id);
                                    const selectedId = Number(selectedIdCandidate);
                                    const hasSelected = Number.isFinite(selectedId);
                                    let saved = false;

                                    // 입력 없음 가드: 전 카테고리 공통 체크
                                    const isCommonEmpty = systemPrompt.length === 0 && userPrompt.length === 0;
                                    if (!isDocGen && isCommonEmpty) {
                                        setIsEmptyInputOpen(true);
                                        setSaving(false);
                                        savingRef.current = false;
                                        return;
                                    }

                                    if (isQa) {
                                        if (hasSelected) {
                                            await api.v1.updateQnaTemplateRouteV1QnaTemplateTemplateIdPut(selectedId, {
                                                systemPrompt: systemPrompt,
                                                userPrompt: userPrompt || null,
                                            });
                                        } else {
                                            await api.v1.createQnaSystemPromptV1QnaTemplatePost({
                                                systemPrompt: systemPrompt,
                                                userPrompt: userPrompt || null,
                                            });
                                        }
                                        await queryClient.invalidateQueries({ queryKey: ['templates', 'qna', 'all'] });
                                        saved = true;
                                    }

                                    if (isSummary) {
                                        if (hasSelected) {
                                            await api.v1.updateSummaryTemplateRouteV1SummaryTemplateTemplateIdPut(selectedId, {
                                                systemPrompt: systemPrompt,
                                                userPrompt: userPrompt,
                                            });
                                        } else {
                                            await api.v1.createQnaSystemPromptV1SummaryTemplatePost({
                                                systemPrompt: systemPrompt,
                                                userPrompt: userPrompt,
                                            });
                                        }
                                        await queryClient.invalidateQueries({ queryKey: ['templates', 'summary', 'all'] });
                                        saved = true;
                                    }

                                    if (isDocGen) {
                                        const subtaskSelected = Boolean(mapSubtaskToCode(subTask));
                                        if (!hasSelected && !subtaskSelected) {
                                            setIsSubTaskRequiredOpen(true);
                                            setSaving(false);
                                            savingRef.current = false;
                                            return;
                                        }
                                        // 문서생성 입력 없음 체크: system/user 모두 비었고, 라벨 값도 모두 비었으면 경고
                                        const allLabelValuesEmpty = items.length === 0 || items.every(it => !String(it.value ?? '').trim());
                                        if (systemPrompt.length === 0 && userPrompt.length === 0 && allLabelValuesEmpty) {
                                            setIsEmptyInputOpen(true);
                                            setSaving(false);
                                            savingRef.current = false;
                                            return;
                                        }
                                        const uiTypeToApiType = (t?: LabelItem['type'] | string): string => {
                                            const val = String(t ?? 'text').toLowerCase();
                                            if (val === 'date-range' || val === 'daterange') return 'daterange';
                                            if (val === 'date' || val === 'datetime') return 'date';
                                            if (val === 'textarea') return 'textarea';
                                            if (val === 'number') return 'number';
                                            return 'text';
                                        };
                                        const normalizeVariables = (
                                            vars: any[]
                                        ): Array<{
                                            id: number;
                                            variable_id?: number;
                                            key?: string;
                                            value?: string | null;
                                            description?: string;
                                            type?: string;
                                            required?: boolean | null;
                                        }> => {
                                            if (!Array.isArray(vars)) return [];
                                            return vars.map((v: any, i: number) => {
                                                // 지원: items(LabelItem) | API 변수 출력 형식 | 임의 객체
                                                const rawId = v?.id ?? v?.variableId;
                                                const parsedId = Number(rawId);
                                                const id = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : i + 1;
                                                const key = (v?.key ?? v?.name ?? `var_${i}`) as string;
                                                const value = (v?.value ?? v?.default ?? '') as string | null;
                                                const description = (v?.description ?? '') as string;
                                                const type = uiTypeToApiType(v?.type);
                                                const required = typeof v?.required === 'boolean' ? v.required : null;
                                                return { id, variable_id: id, key, value, description, type, required };
                                            });
                                        };

                                        const sourceVars =
                                            Array.isArray(items) && items.length > 0
                                                ? items
                                                : Array.isArray((selectedTemplate as any)?.variables)
                                                ? (selectedTemplate as any).variables
                                                : Array.isArray((activeTemplate as any)?.variables)
                                                ? (activeTemplate as any).variables
                                                : [];
                                        const uiVariables = normalizeVariables(sourceVars);
                                        const payload = {
                                            name: (selectedTemplate as any)?.name ?? mapSubtaskToCode(subTask) ?? undefined,
                                            systemPrompt: systemPrompt,
                                            userPrompt: userPrompt || null,
                                            variables: uiVariables,
                                        } as any;
                                        if (hasSelected) {
                                            // 업데이트: 먼저 템플릿의 기본 필드만 갱신(variables 는 서버 병합 로직 회피 위해 빈 배열)
                                            await api.v1.updateDocGenPromptV1DocGenTemplateTemplateIdPut(selectedId, {
                                                name: (selectedTemplate as any)?.name ?? mapSubtaskToCode(subTask) ?? undefined,
                                                systemPrompt: systemPrompt,
                                                userPrompt: userPrompt || null,
                                                variables: [],
                                            } as any);

                                            // 현재 서버 변수 목록 조회
                                            const detail = await api.v1.getDocGenTemplateRouteV1DocGenTemplateTemplateIdGet(selectedId);
                                            const serverVarsRaw = (detail as any)?.data?.variables ?? [];
                                            const serverVars = Array.isArray(serverVarsRaw) ? serverVarsRaw : [];

                                            const serverByKey: Record<string, any> = {};
                                            for (const sv of serverVars) {
                                                const k = String(sv?.key ?? '');
                                                if (k.length > 0) serverByKey[k] = sv;
                                            }

                                            const uiByKey: Record<string, any> = {};
                                            for (const v of uiVariables) {
                                                const k = String((v as any)?.key ?? '');
                                                if (k.length > 0) uiByKey[k] = v;
                                            }

                                            // 삭제 대상: 서버에 있고 UI에는 없는 키
                                            const toDelete: Array<number> = [];
                                            for (const k in serverByKey) {
                                                if (!uiByKey[k]) {
                                                    const idNum = Number(serverByKey[k]?.id);
                                                    if (Number.isFinite(idNum)) toDelete.push(idNum);
                                                }
                                            }
                                            for (const delId of toDelete) {
                                                await api.v1.deleteDocGenPromptVariableV1DocGenTemplateTemplateIdVariableDelete(selectedId, {
                                                    variable_id: delId,
                                                } as any);
                                            }

                                            // 생성/갱신 대상: UI에 있고, 서버에 없거나 내용이 달라진 키
                                            for (const k in uiByKey) {
                                                const u = uiByKey[k];
                                                const s = serverByKey[k];
                                                const uType = (u as any)?.type;
                                                const uDesc = (u as any)?.description ?? '';
                                                const uVal = (u as any)?.value ?? '';
                                                const uReq = (u as any)?.required ?? null;
                                                if (!s) {
                                                    await api.v1.createDocGenPromptVariableV1DocGenTemplateTemplateIdVariablePost(selectedId, {
                                                        key: k,
                                                        value: uVal,
                                                        description: uDesc,
                                                        type: uType,
                                                        required: uReq,
                                                    } as any);
                                                } else {
                                                    const sType = (s as any)?.type;
                                                    const sDesc = (s as any)?.description ?? '';
                                                    const sVal = (s as any)?.value ?? '';
                                                    const sReq = (s as any)?.required ?? null;
                                                    const changed =
                                                        String(uType) !== String(sType) ||
                                                        String(uDesc) !== String(sDesc) ||
                                                        String(uVal) !== String(sVal) ||
                                                        (uReq ?? null) !== (sReq ?? null);
                                                    if (changed) {
                                                        const sid = Number((s as any)?.id);
                                                        if (Number.isFinite(sid)) {
                                                            await api.v1.deleteDocGenPromptVariableV1DocGenTemplateTemplateIdVariableDelete(selectedId, {
                                                                variable_id: sid,
                                                            } as any);
                                                        }
                                                        await api.v1.createDocGenPromptVariableV1DocGenTemplateTemplateIdVariablePost(selectedId, {
                                                            key: k,
                                                            value: uVal,
                                                            description: uDesc,
                                                            type: uType,
                                                            required: uReq,
                                                        } as any);
                                                    }
                                                }
                                            }
                                        } else {
                                            const codeName = mapSubtaskToCode(subTask);
                                            if (!codeName) {
                                                setSaving(false);
                                                savingRef.current = false;
                                                return;
                                            }
                                            // 1) 템플릿을 variables 없이 먼저 생성하여 서버가 id를 부여하게 함
                                            const created = await api.v1.createDocGenPromptV1DocGenTemplatePost({
                                                name: codeName,
                                                systemPrompt: systemPrompt,
                                                userPrompt: userPrompt || null,
                                                variables: [],
                                            } as any);
                                            let newId = Number((created as any)?.data?.id ?? (created as any)?.id);
                                            if (!Number.isFinite(newId)) {
                                                // 생성 응답에 id가 없으므로 목록에서 방금 생성한 템플릿을 찾아 id를 확보
                                                const list = await api.v1.listDocGenTemplatesAllRouteV1DocGenTemplatesAllGet();
                                                const templates = Array.isArray((list as any)?.data?.templates) ? (list as any).data.templates : [];
                                                const found =
                                                    templates.find((t: any) => {
                                                        const nameOk = String(t?.name ?? '') === codeName;
                                                        const sysOk = String(t?.systemPrompt ?? (t as any)?.system_prompt ?? '') === String(systemPrompt);
                                                        const userOk = String(t?.userPrompt ?? (t as any)?.user_prompt ?? '') === String(userPrompt || '');
                                                        return nameOk && sysOk && userOk;
                                                    }) || templates.find((t: any) => String(t?.name ?? '') === codeName);
                                                const fid = Number((found as any)?.id);
                                                if (Number.isFinite(fid)) newId = fid;
                                            }
                                            if (Number.isFinite(newId)) {
                                                // 2) 변수들을 하나씩 추가 (서버에서 id 생성)
                                                for (const v of uiVariables) {
                                                    const { key, value, description, type, required } = v as any;
                                                    await api.v1.createDocGenPromptVariableV1DocGenTemplateTemplateIdVariablePost(newId, {
                                                        key,
                                                        value,
                                                        description,
                                                        type,
                                                        required,
                                                    } as any);
                                                }
                                            }
                                        }
                                        await queryClient.invalidateQueries({ queryKey: ['templates', 'doc_gen', 'all'] });
                                        saved = true;
                                    }
                                    if (saved) {
                                        setBaseline({ system: systemPrompt, user: userPrompt, items });
                                        setIsSaveSuccessOpen(true);
                                    }
                                } catch (e) {
                                    console.error(e);
                                } finally {
                                    setSaving(false);
                                    savingRef.current = false;
                                }
                            }}>
                            {tx('저장', 'Save')}
                        </button>
                    </div>
                )}
            </div>

            <Modal
                isOpen={isUnsavedConfirmOpen}
                onClose={() => setIsUnsavedConfirmOpen(false)}
                title={tx('저장되지 않은 변경사항', 'Unsaved changes')}
                size="sm">
                <div style={{ fontSize: 16 }}>{tx('작성 중인 내용이 저장되지 않았습니다. 계속 진행하시겠습니까?', 'You have unsaved changes. Continue?')}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('unSaveCancleBtn')} onClick={() => setIsUnsavedConfirmOpen(false)}>
                        {tx('취소', 'Cancel')}
                    </button>
                    <button
                        className={cx('unSaveOkBtn')}
                        onClick={() => {
                            setIsUnsavedConfirmOpen(false);
                            const nextSub = pendingSubTask;
                            if (nextSub !== null) {
                                setSubTask(nextSub);
                                setSelectedTemplate(null);
                                setItems(initialItemsFor(nextSub, tx));
                                setIsFreshPrompt(true);
                                setSystemPromptDraft('');
                                setDocPrompt('');
                                setPendingSubTask(null);
                                return;
                            }
                            if (pendingTask !== null) {
                                const nextTask = pendingTask;
                                setTask(nextTask);
                                setSelectedTemplate(null);
                                setSubTask('');
                                if (nextTask === 'doc_gen') {
                                    setItems(initialItemsFor('', tx));
                                } else {
                                    setItems([]);
                                }
                                setIsFreshPrompt(true);
                                setSystemPromptDraft('');
                                setDocPrompt('');
                                setPendingTask(null);

                                if (pendingOpenList) {
                                    setPendingOpenList(false);
                                    setShowList(true);
                                }
                                return;
                            }
                            if (pendingOpenList) {
                                setPendingOpenList(false);
                                setShowList(true);
                                return;
                            }
                            setSelectedTemplate(null);
                            if (isDocGen) {
                                const src: any = activeTemplate;
                                if (src && Array.isArray(src?.variables)) {
                                    const base = mapVariablesToLabels(src.variables as VariableItemOutputType[]);
                                    const cleared = base.map(it => ({ ...it, value: '' }));
                                    setItems(cleared);
                                } else {
                                    setItems(initialItemsFor(subTask, tx));
                                }
                            } else {
                                setItems([]);
                            }
                            setIsFreshPrompt(true);
                            setSystemPromptDraft('');
                            setDocPrompt('');
                        }}>
                        {tx('계속', 'Continue')}
                    </button>
                </div>
            </Modal>

            <Modal
                isOpen={isSubTaskRequiredOpen}
                onClose={() => setIsSubTaskRequiredOpen(false)}
                title={tx('세부 테스크 선택 필요', 'Sub task required')}
                size="sm">
                <div style={{ fontSize: 16 }}>{tx('문서생성 저장을 위해 세부 테스크를 선택해주세요.', 'Please select a sub task to save Doc generation.')}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('unSaveOkBtn')} onClick={() => setIsSubTaskRequiredOpen(false)}>
                        {tx('확인', 'OK')}
                    </button>
                </div>
            </Modal>

            <Modal isOpen={isEmptyInputOpen} onClose={() => setIsEmptyInputOpen(false)} title={tx('입력 내용 없음', 'No input to save')} size="sm">
                <div style={{ fontSize: 16 }}>
                    {tx('저장할 내용이 없습니다. 항목을 입력하거나 템플릿을 선택해주세요.', 'Nothing to save. Enter fields or select a template.')}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('unSaveOkBtn')} onClick={() => setIsEmptyInputOpen(false)}>
                        {tx('확인', 'OK')}
                    </button>
                </div>
            </Modal>

            <Modal isOpen={isSaveSuccessOpen} onClose={() => setIsSaveSuccessOpen(false)} title={tx('저장 완료', 'Saved')} size="sm">
                <div style={{ fontSize: 16 }}>{tx('변경사항이 저장되었습니다.', 'Your changes have been saved.')}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('unSaveOkBtn')} onClick={() => setIsSaveSuccessOpen(false)}>
                        {tx('확인', 'OK')}
                    </button>
                </div>
            </Modal>
        </div>
    );
};
export default PromptAndLLMSettings;
