import classNames from 'classnames/bind';
import { useState } from 'react';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Modal from '~/shared/ui/Modal/Modal';
import styles from './LLMselectAndEvaluation.module.scss';
import PerformanceCards from './PerformanceCards/PerformanceCards';
import ServiceModelSettings from './ServiceModelSettings/ServiceModelSettings';
import SystemPromptAndReference from './SystemPromptAndReference/SystemPromptAndReference';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

const LLMselectAndEvaluation = () => {
    const { tx } = useI18n();
    const { data: modelList } = useModelListQuery('all', 'business_trip');
    const modelNames = (modelList ?? []).map(m => m.name);
    const DEFAULT_MODEL = 'Qwen2.5-7B-Instruct-1M';
    const ALLOWED_MODELS = [DEFAULT_MODEL, 'gpt-oss-20b'];

    const filteredModels = ALLOWED_MODELS;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedValues, setSelectedValues] = useState({
        task: '문서생성',
        subTask: '출장계획서',
        model: '',
    });
    const [systemPrompt, setSystemPrompt] = useState<{ id: number | null; systemPrompt: string }>({ id: null, systemPrompt: "" });
    const [runItems, setRunItems] = useState<Array<{ slot: 'm1' | 'm2' | 'm3'; title: string; rouge?: number; acc?: number; body: string }>>([
        { slot: 'm1', title: '모델1', body: '' },
        { slot: 'm2', title: '모델2', body: '' },
        { slot: 'm3', title: '모델3', body: '' },
    ]);
    const [availableModels, setAvailableModels] = useState<string[]>([]);

    const safeNum = (v: unknown): number | undefined => {
        if (typeof v === 'number' && Number.isFinite(v)) return v;
        if (typeof v === 'string') {
            const n = Number(v);
            if (Number.isFinite(n)) return n;
        }
        return undefined;
    };

    const extractRouge = (data: any): number | undefined => {
        const cand = safeNum(
            data?.rouge ?? data?.metrics?.rouge ?? data?.score?.rouge ?? data?.eval?.rouge
        );
        if (typeof cand === 'number') {
            // 0~1 범위면 %로 변환
            if (cand <= 1) return cand * 100;
            return cand;
        }
        return undefined;
    };

    const extractAcc = (data: any): number | undefined => {
        return safeNum(
            data?.acc ?? data?.accuracy ?? data?.metrics?.acc ?? data?.metrics?.accuracy ?? data?.score?.acc
        );
    };

    const extractBody = (data: any): string => {
        const tryPaths: Array<any> = [
            data?.output,
            data?.answer,
            data?.text,
            data?.result,
            data?.generated,
            data?.completion,
            data?.choices?.[0]?.message?.content,
            data?.run?.output,
            data?.run?.answer,
            data?.run?.text,
        ];
        for (const v of tryPaths) {
            if (typeof v === 'string' && v.trim().length > 0) return v;
        }
        try {
            return JSON.stringify(data);
        } catch {
            return String(data ?? '');
        }
    };
    const handleApplySettings = (values: { task: string; subTask: string; model: string }) => {
        setSelectedValues(values);
    };;

    const handleSetDefaultModel = (modelName: string) => {
        setSelectedValues(prev => ({ ...prev, model: modelName }));
        setIsModalOpen(true);
    };

    const getTaskDisplayName = (task: string) => {
        switch (task) {
            case '문서생성':
                return '문서생성';
            case '문서요약':
                return '문서요약';
            case '질의응답':
                return '질의응답';
            default:
                return task;
        }
    };

    const getSubTaskDisplayName = (subTask: string) => {
        switch (subTask) {
            case '출장계획서':
                return '출장계획서';
            case '보고서':
                return '보고서';
            case '요청서':
                return '요청서';
            default:
                return subTask;
        }
    };

    return (
        <div className={cx('container')}>
            <h1 className={cx('title')}>{tx('서비스별 LLM 선택 및 평가', 'LLM selection & evaluation by service')}</h1>

            <ServiceModelSettings
                models={filteredModels}
                defaultModel={DEFAULT_MODEL}
                currentModel={selectedValues.model || DEFAULT_MODEL}
                onApply={handleApplySettings}
                onSystemPromptChange={setSystemPrompt}
                onAvailableModels={setAvailableModels}
            />
            <SystemPromptAndReference
                serviceModel={selectedValues.model}
                systemPrompt={systemPrompt.systemPrompt}
                promptId={systemPrompt.id ?? undefined}
                task={selectedValues.task}
                subTask={selectedValues.subTask}
                availableModels={availableModels}
                onRunStart={(runs) => {
                    // 카드 3개는 유지, 제목만 실행 전 갱신
                    setRunItems(prev => prev.map(item => {
                        const found = runs.find(r => r.slot === item.slot);
                        if (!found) return item;
                        return { ...item, title: found.modelName, body: '', rouge: undefined, acc: undefined };
                    }));
                }}
                onModelResult={(slot, modelName, data: any) => {
                    const rouge = extractRouge(data);
                    const acc = extractAcc(data);
                    const body = extractBody(data);
                    setRunItems(prev => prev.map(item => item.slot === slot ? { ...item, title: modelName, rouge, acc, body } : item));
                }}
            />
            <PerformanceCards items={runItems.map(({ title, rouge, acc, body }) => ({ title, rouge, acc, body }))} onSetDefaultModel={handleSetDefaultModel} />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={tx('기본 모델 설정 완료', 'Default model set')} size="sm">
                <div style={{ padding: '25px 0', fontSize: 16 }}>
                    <p>
                        {tx('현재', 'Current')} {getTaskDisplayName(selectedValues.task)}-{getSubTaskDisplayName(selectedValues.subTask)}{tx('에서', ' |')}{' '}
                        <span style={{ color: 'var(--color-primary)', display: "inline-block"  }}> {selectedValues.model}</span>{tx('을 기본 모델로 설정되었습니다.', ' is set as the default model.')}
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default LLMselectAndEvaluation;
