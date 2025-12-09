import classNames from 'classnames/bind';
import styles from './ModelPickersAndTest.module.scss';
import { useEffect, useMemo, useState } from 'react';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type Models = { m1?: string; m2?: string; m3?: string };

type Props = {
    modelOptions: string[];
    onRunTest?: (models: Models) => void;
    selectedModels?: Models;
    onModelChange?: (models: Models) => void;
};

const ModelPickersAndTest = ({ modelOptions, onRunTest, selectedModels, onModelChange }: Props) => {
    const { tx } = useI18n();
    const initialLocal = useMemo(() => ({
        m1: (selectedModels?.m1 && selectedModels.m1.trim()) ? selectedModels.m1 : (modelOptions[0] ?? ""),
        m2: selectedModels?.m2 ?? modelOptions[1] ?? modelOptions[0] ?? "",
        m3: selectedModels?.m3 ?? modelOptions[2] ?? modelOptions[0] ?? "",
    }), [modelOptions, selectedModels?.m1, selectedModels?.m2, selectedModels?.m3]);

    const [local, setLocal] = useState<Models>(initialLocal);

    // selectedModels 또는 modelOptions가 바뀌면 로컬 상태를 동기화
    useEffect(() => {
        setLocal(initialLocal);
    }, [initialLocal]);

    const handleModelChange = (key: keyof Models, value: string) => {
        const next: Models = { ...(selectedModels ?? local), [key]: value };
        if (onModelChange) onModelChange(next);
    };

    const handleClick = () => {
        const m1 = selectedModels?.m1 ?? local.m1;
        const m2 = selectedModels?.m2 ?? local.m2;
        const m3 = selectedModels?.m3 ?? local.m3;
        if (!onRunTest) return;
        onRunTest({ m1, m2, m3 });
    };

    return (
        <section className={cx('section')} aria-labelledby="model-pickers-title">
            <h2 id="model-pickers-title" className={cx('section_title')}>
                {tx('모델 선택', 'Pick models')}
            </h2>
            <div className={cx('flex')}>
                <div className={cx('field')}>
                    <label className={cx('label')}>{tx('모델1', 'Model 1')}</label>
                    {/* 모델1은 상위 설정과 동기화된 읽기 전용 값으로 표시 */}
                    <div className={cx('readonly_value')} aria-live="polite">
                        {selectedModels?.m1 && selectedModels.m1.trim() ? selectedModels.m1 : modelOptions[0] ?? ''}
                    </div>
                </div>
                <div className={cx('field')}>
                    <label className={cx('label')}>{tx('모델2', 'Model 2')}</label>
                    <select
                        className={cx("select")}
                        value={(modelOptions.includes((selectedModels?.m2 ?? local.m2) || "")) ? (selectedModels?.m2 ?? local.m2) : (modelOptions[0] ?? "")}
                        onChange={(e) => handleModelChange("m2", e.target.value)}
                    >
                        {modelOptions.map((m) => (
                            <option key={`m2-${m}`} value={m}>{m}</option>
                        ))}
                        {modelOptions.length === 0 && <option value="" disabled>{tx('로드된 모델 없음', 'No loaded models')}</option>}
                    </select>
                </div>
                <div className={cx('field')}>
                    <label className={cx('label')}>{tx('모델3', 'Model 3')}</label>
                    <select
                        className={cx("select")}
                        value={(modelOptions.includes((selectedModels?.m3 ?? local.m3) || "")) ? (selectedModels?.m3 ?? local.m3) : (modelOptions[0] ?? "")}
                        onChange={(e) => handleModelChange("m3", e.target.value)}
                    >
                        {modelOptions.map((m) => (
                            <option key={`m3-${m}`} value={m}>{m}</option>
                        ))}
                        {modelOptions.length === 0 && <option value="" disabled>{tx('로드된 모델 없음', 'No loaded models')}</option>}
                    </select>
                </div>
            </div>
            <div className={cx('actions')}>
                <button type="button" className={cx('run_btn')} onClick={handleClick}>
                    {tx('성능 테스트', 'Run performance test')}
                </button>
            </div>
        </section>
    );
};

export default ModelPickersAndTest;
// ...existing code...
