import classNames from 'classnames/bind';
import { useState } from 'react';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Modal from '~/shared/ui/Modal/Modal';
import styles from './LLMselectAndEvaluation.module.scss';
import PerformanceCards from './PerformanceCards/PerformanceCards';
import ServiceModelSettings from './ServiceModelSettings/ServiceModelSettings';
import SystemPromptAndReference from './SystemPromptAndReference/SystemPromptAndReference';

const cx = classNames.bind(styles);

const LLMselectAndEvaluation = () => {
    const { data: modelList } = useModelListQuery("all", "business_trip");
    const modelNames = (modelList ?? []).map((m) => m.name);
    const DEFAULT_MODEL = "Qwen2.5-7B-Instruct-1M";
    const ALLOWED_MODELS = [DEFAULT_MODEL, "gpt-oss-20b"];

    const filteredModels = ALLOWED_MODELS;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedValues, setSelectedValues] = useState({
        task: "문서생성",
        subTask: "출장계획서",
        model: ""
    });
    const [systemPrompt, setSystemPrompt] = useState<string>('basic');

    const handleApplySettings = (values: { task: string; subTask: string; model: string }) => {
        setSelectedValues(values);
    };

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
            <h1 className={cx('title')}>서비스별 LLM 선택 및 평가</h1>

            <ServiceModelSettings
                models={filteredModels}
                defaultModel={DEFAULT_MODEL}
                currentModel={selectedValues.model || DEFAULT_MODEL}
                onApply={handleApplySettings}
                onSystemPromptChange={setSystemPrompt}
            />
            <SystemPromptAndReference serviceModel={selectedValues.model || (filteredModels[0] ?? "")} systemPrompt={systemPrompt} />
            <PerformanceCards onSetDefaultModel={handleSetDefaultModel} />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="기본 모델 설정 완료" size="sm">
                <div style={{ padding: '25px 0', fontSize: 16 }}>
                    <p>
                        현재 {getTaskDisplayName(selectedValues.task)}-{getSubTaskDisplayName(selectedValues.subTask)}에서{' '}
                        <span style={{ color: 'var(--color-primary)' }}> {selectedValues.model}</span>을 기본 모델로 설정되었습니다.
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default LLMselectAndEvaluation;
