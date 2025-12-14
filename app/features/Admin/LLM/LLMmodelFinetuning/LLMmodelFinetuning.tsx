import classNames from 'classnames/bind';
import styles from './LLMmodelFinetuning.module.scss';
import TaskSection from './TaskSection/TaskSection';
import LearningParamsSection from './LearningParamsSection/LearningParamsSection';
import DatasetUploadSection from './DatasetUploadSection/DatasetUploadSection';
import FinetuningParamsSection from './FinetuningParamsSection/FinetuningParamsSection';
import ScheduleSection from './ScheduleSection/ScheduleSection';
import { useEffect, useMemo, useState } from 'react';
import { useLaunchFineTuningMutation } from '../hooks/useLaunchFineTuningMutation';
import { useFineTuningStatusQuery } from '../hooks/useFineTuningStatusQuery';
import type { FineTuneRequestType } from '~/api';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import { useDocGenTemplatesAll, useQaTemplatesAll, useSummaryTemplatesAll } from '../../PromptAndLLMSettings/hooks/useTemplateQueries';
import { loadFineTuneState, saveFineTuneState, clearFineTuneState } from '~/shared/lib/persistUpload';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

const LLMmodelFinetuning = () => {
    const { tx } = useI18n();
    const [startNow, setStartNow] = useState(false);
    const [startAt, setStartAt] = useState<string>('');
    const [jobId, setJobId] = useState<string>('');
    const [category, setCategory] = useState<string>('qna');
    const [subcategory, setSubcategory] = useState<string>('');
    const [baseModelName, setBaseModelName] = useState<string>('');
    const [saveModelName, setSaveModelName] = useState<string>('');
    const [systemPrompt, setSystemPrompt] = useState<string>('You are a helpful assistant.');
    const [trainSetFile, setTrainSetFile] = useState<string>('');
    const [trainSetBinary, setTrainSetBinary] = useState<File | null>(null);
    const [launching, setLaunching] = useState<boolean>(false);

    const launchMutation = useLaunchFineTuningMutation();
    const statusQuery = useFineTuningStatusQuery(jobId || undefined, category);
    useEffect(() => {
        const s = String(statusQuery.data?.status || '').toLowerCase();
        const p = typeof statusQuery.data?.progress === 'number' ? statusQuery.data.progress : undefined;

        const doneByStatus = ['done', 'finished', 'complete', 'completed', 'success', 'succeeded', 'error', 'failed', 'canceled', 'cancelled'].some(k =>
            s.includes(k)
        );
        const doneByProgress = typeof p === 'number' && p >= 100;

        if (statusQuery.isError && jobId) {
            setJobId('');
            clearFineTuneState();
            return;
        }
        if ((doneByStatus || doneByProgress) && jobId) {
            setJobId('');
            clearFineTuneState();
        }
    }, [jobId, statusQuery.data, statusQuery.isError]);
    const [finetune, setFinetune] = useState<{
        batchSize: number;
        epochs: number;
        learningRate: number;
        overfittingPrevention: boolean;
        tuningType: string;
        quantizationBits?: number | null;
    }>({ batchSize: 4, epochs: 3, learningRate: 0.0002, overfittingPrevention: true, tuningType: 'QLORA', quantizationBits: 8 });

    const handleLaunch = async (isImmediate: boolean) => {
        try {
            setLaunching(true);

            if (!baseModelName || !saveModelName) {
                alert(tx('모델 이름을 입력하세요.', 'Please enter the model name.'));
                return;
            }

            setStartNow(isImmediate);
            if (isImmediate) {
                setStartAt('');
            }

            const request: FineTuneRequestType = {
                category: normalizedCategory,
                subcategory: subtaskCode || undefined,
                baseModelName: baseModelName.trim(),
                saveModelName: saveModelName.trim(),
                systemPrompt: (systemPrompt || 'You are a helpful assistant.').trim(),
                batchSize: finetune.batchSize,
                epochs: finetune.epochs,
                learningRate: finetune.learningRate,
                overfittingPrevention: finetune.overfittingPrevention,
                gradientAccumulationSteps: 8,
                quantizationBits: finetune.tuningType === 'QLORA' ? Number(finetune.quantizationBits) : null,
                tuningType: finetune.tuningType,
                trainSetFile: trainSetFile.trim(),
            } as unknown as FineTuneRequestType;

            console.log('Fine-tune request:', JSON.stringify(request, null, 2));

            const res = await launchMutation.mutateAsync({
                data: request,
                category: normalizedCategory,
                trainSetFile: trainSetBinary,
                startNow: isImmediate,
                startAt: isImmediate ? '' : startAt,
            });
            const nextJobId = String((res as any)?.jobId || '');
            if (nextJobId) {
                setJobId(nextJobId);
                saveFineTuneState({ jobId: nextJobId, category: normalizedCategory });
            }
            setLaunching(false);
        } catch (e) {
            console.error(e);
            setLaunching(false);
        }
    };

    // 카테고리/서브카테고리 정규화
    const normalizedCategory = useMemo(() => {
        if (category === '문서생성' || category === 'doc_gen') return 'doc_gen';
        if (category === '문서요약' || category === 'summary') return 'summary';
        if (category === '질의응답' || category === 'QnA' || category === 'qna') return 'qna';
        return category;
    }, [category]);
    const subtaskCode = useMemo(() => {
        if (normalizedCategory !== 'doc_gen') return undefined;
        const map = (label: string): string | undefined => {
            if (!label) return undefined;
            if (label === '출장계획서' || label === 'travel_plan' || label === 'business_trip') return 'business_trip';
            if (label === '회의록' || label === 'meeting_minutes' || label === 'meeting') return 'meeting';
            if (label === '보고서' || label === 'report' || label === 'Business_Trip_Report') return 'report';
            return undefined;
        };
        return map(subcategory);
    }, [normalizedCategory, subcategory]);

    // 복원: 이전 jobId/category
    useEffect(() => {
        const persisted = loadFineTuneState();
        if (persisted?.jobId) setJobId(persisted.jobId);
        if (persisted?.category && typeof persisted.category === 'string') setCategory(persisted.category);
    }, []);

    // 모델 목록 불러오기(로드된 모델 기준)
    const { data: modelList } = useModelListQuery(normalizedCategory as any, subtaskCode as any);
    const baseModelOptions: string[] = useMemo(() => {
        const items = Array.isArray(modelList) ? modelList : [];
        const names = items
            .filter((m: any) => m && m.loaded)
            .map((m: any) => String(m.name || ''))
            .filter((name: string) => {
                const s = String(name).toLowerCase();
                // 하이픈/언더스코어 등 경계 기준으로 'lora' 또는 'qlora'가 포함된 모델은 제외
                const hasLora = /(^|[^a-z0-9])(q?lora)([^a-z0-9]|$)/i.test(s);
                if (hasLora) return false;
                return true;
            });
        return names;
    }, [modelList]);

    // 시스템 프롬프트 템플릿 불러오기 및 옵션화
    const docEnabled = normalizedCategory === 'doc_gen';
    const qaEnabled = normalizedCategory === 'qna';
    const summaryEnabled = normalizedCategory === 'summary';
    const { data: docGenTemplates } = useDocGenTemplatesAll(docEnabled);
    const { data: qaTemplates } = useQaTemplatesAll(qaEnabled);
    const { data: summaryTemplates } = useSummaryTemplatesAll(summaryEnabled);
    const systemPromptOptions = useMemo(() => {
        const list = (() => {
            if (normalizedCategory === 'doc_gen') {
                const all = Array.isArray(docGenTemplates?.templates) ? docGenTemplates?.templates : [];
                if (!subtaskCode) return all;
                return all.filter((t: any) => String(t?.name ?? '') === subtaskCode || String(t?.name ?? '') === subcategory);
            }
            if (normalizedCategory === 'qna') return Array.isArray(qaTemplates?.templates) ? qaTemplates.templates : [];
            if (normalizedCategory === 'summary') return Array.isArray(summaryTemplates?.templates) ? summaryTemplates.templates : [];
            return [] as any[];
        })();
        const opts: Array<{ value: string; label: string; systemPrompt: string }> = [];
        // 비즈니스 규칙: 문서생성-출장계획서 기본 시스템 프롬프트 제공
        if (normalizedCategory === 'doc_gen' && subtaskCode === 'business_trip') {
            const defaultText = '당신은 간단한 출장 계획 메모를 작성하는 도우미입니다. 입력된 변수만 사용해서 핵심 일정과 준비물을 요약하세요.';
            opts.push({ value: 'default_business_trip', label: `business_trip - ${defaultText}`, systemPrompt: defaultText });
        }
        const truncate = (s: string, n: number) => (s && s.length > n ? s.slice(0, n) + '...' : s || '');
        for (const t of list) {
            const id = String(t?.id ?? t?.name ?? Math.random().toString(36).slice(2));
            const name = String(t?.name ?? `템플릿 ${id}`);
            const sys = String(t?.systemPrompt ?? (t as any)?.system_prompt ?? '');
            const label = sys ? `${name} - ${truncate(sys, 80)}` : name;
            opts.push({ value: id, label, systemPrompt: sys });
        }
        return opts;
    }, [normalizedCategory, subtaskCode, subcategory, docGenTemplates, qaTemplates, summaryTemplates]);

    return (
        <div className={cx('container')}>
            <h1 className={cx('title')}>{tx('LLM 모델 파인튜닝', 'LLM model fine-tuning')}</h1>

            <div className={cx('flex')}>
                <div className={cx('left')}>
                    <TaskSection
                        onChange={v => {
                            setCategory(v.task);
                            setSubcategory(v.subTask);
                        }}
                    />
                    <LearningParamsSection
                        baseModelOptions={baseModelOptions}
                        systemPromptOptions={systemPromptOptions}
                        onChange={v => {
                            setBaseModelName(v.baseModelName);
                            setSaveModelName(v.saveModelName);
                            setSystemPrompt(v.systemPrompt);
                        }}
                    />
                    <DatasetUploadSection onSelectTrainFile={f => setTrainSetBinary(f)} />
                </div>
                <div className={cx('right')}>
                    <div className={cx('finetuning_param')}>
                        <FinetuningParamsSection onChange={v => setFinetune(v)} />
                    </div>
                    <div className={cx('finetuning_schedule')}>
                        <ScheduleSection
                            startNow={startNow}
                            startAt={startAt}
                            onStartNowChange={value => {
                                setStartNow(value);
                                if (value) {
                                    // 즉시 실행이면 예약 시작을 비움
                                    setStartAt('');
                                }
                            }}
                            onStartAtChange={value => {
                                setStartAt(value);
                            }}
                            onLaunchNow={() => handleLaunch(true)}
                            onLaunchSchedule={() => handleLaunch(false)}
                            active={(() => {
                                if (launching) return true;
                                if (!jobId) return false;
                                if (statusQuery.isError) return false;
                            
                                const s = String(statusQuery.data?.status || "").toLowerCase();
                                const p = typeof statusQuery.data?.progress === "number" ? statusQuery.data.progress : undefined;
                            
                                const doneByStatus = ["done","finished","complete","completed","success","succeeded","error","failed","canceled","cancelled"].some(k => s.includes(k));
                                if (doneByStatus) return false;
                            
                                const activeByStatus = ["queued","pending","waiting","preparing","initializing","starting","running","training","saving","uploading","processing"].some(k => s.includes(k));
                                if (activeByStatus) return true;
                            
                                if (typeof p === "number") {
                                    if (p >= 100) return false;
                                    if (p > 0) return true;
                                }
                            
                                return false;
                            })()}
                            progressPercent={typeof statusQuery.data?.progress === 'number' ? statusQuery.data?.progress : undefined}
                            statusText={statusQuery.data?.status}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LLMmodelFinetuning;
