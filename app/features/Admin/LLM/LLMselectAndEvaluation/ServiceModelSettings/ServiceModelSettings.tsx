import { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./ServiceModelSettings.module.scss";

const cx = classNames.bind(styles);

type Props = {
    models: string[];
    onApply?: (params: { task: string; subTask: string; model: string }) => void;
    onSystemPromptChange?: (promptKey: string) => void;
    defaultModel?: string;
    currentModel?: string;
};

const ServiceModelSettings = ({ models, onApply, onSystemPromptChange, defaultModel, currentModel }: Props) => {
    const [task, setTask] = useState("문서생성");
    const [subTask, setSubTask] = useState("출장계획서");
    const [model, setModel] = useState("");
    const [sysPrompt, setSysPrompt] = useState<string>("basic");
    const sysPromptLabels: Record<string, string> = {
        none: "프롬프트 없음",
        basic: "기본 프롬프트",
        custom1: "커스텀 프롬프트 1",
    };
    const [selectedModels, setSelectedModels] = useState<{ m1?: string; m2?: string; m3?: string }>({ m1: undefined });

    const handleApply = () => {
        if (onApply) {
            onApply({ task, subTask, model });
        }
    };

    // 값이 변경될 때마다 상위로 전달
    const handleTaskChange = (newTask: string) => {
        setTask(newTask);
        if (onApply) {
            onApply({ task: newTask, subTask, model });
        }
    };

    const handleSubTaskChange = (newSubTask: string) => {
        setSubTask(newSubTask);
        if (onApply) {
            onApply({ task, subTask: newSubTask, model });
        }
    };

    const handleModelChange = (newModel: string) => {
        setModel(newModel);
        if (onApply) {
            onApply({ task, subTask, model: newModel });
        }
    };

    const handleSysPromptChange = (key: string) => {
        if (typeof key !== "string") return;
        setSysPrompt(key);
        if (onSystemPromptChange) onSystemPromptChange(sysPromptLabels[key] ?? key);
    };

    // 모델 목록 또는 기본 모델이 바뀌면 선호 기본값으로 동기화
    // useEffect(() => {
    //     let preferred = "";
    //     if (defaultModel) {
    //         const exists = models.includes(defaultModel);
    //         if (exists) preferred = defaultModel;
    //     }
    //     if (!preferred && models.length > 0) preferred = models[0];
    //     const shouldUpdate = preferred && preferred !== model;
    //     if (shouldUpdate) {
    //         setModel(preferred);
    //         if (onApply) onApply({ task, subTask, model: preferred });
    //     }
    // }, [models, defaultModel]);

    // 시스템 프롬프트 초기값을 상위로 동기화
    useEffect(() => {
        if (onSystemPromptChange) onSystemPromptChange(sysPromptLabels[sysPrompt] ?? sysPrompt);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // useEffect(() => {
    //     if (currentModel) {
    //         setModel(currentModel);
    //     }
    // }, [currentModel]);


    return (
        <section className={cx("section")} aria-labelledby="service-model-settings-title">
            <h2 id="service-model-settings-title" className={cx("section_title")}>서비스별 모델 설정</h2>
            <p className={cx("description")}>여러 모델의 응답을 비교하고, 학습 시 저장된 성능 점수(ROUGE)를 확인할 수 있습니다.</p>
            <div className={cx("flex")}>
                <div className={cx("field")}>
                    <label className={cx("label")}>태스크 선택</label>
                    <select className={cx("select")} value={task} onChange={(e) => handleTaskChange(e.target.value)}>
                        <option value="문서생성">문서생성</option>
                        <option value="문서요약">문서요약</option>
                        <option value="질의응답">질의응답</option>
                    </select>
                </div>

                <div className={cx("field")}>
                    <label className={cx("label")}>세부 태스크</label>
                    <select className={cx("select")} value={subTask} onChange={(e) => handleSubTaskChange(e.target.value)}>
                        <option value="출장계획서">출장계획서</option>
                        <option value="보고서">보고서</option>
                        <option value="요청서">요청서</option>
                    </select>
                </div>

                <div className={cx("field")}>
                    <label className={cx("label")}>모델 선택</label>
                    <select className={cx("select")} value={model} onChange={(e) => handleModelChange(e.target.value)}>
                        <option value="Qwen2.5-7B-Instruct-1M">Qwen2.5-7B-Instruct-1M</option>
                        <option value="gpt-oss-20b">gpt-oss-20b</option>
                    </select>
                </div>
            </div>
            <div className={cx("card_header")}>
                <div>
                    <div className={cx("card_title")} id="sys-select-title">시스템 프롬프트 선택</div>
                    <select
                        className={cx("prompt_select")}
                        value={sysPrompt}
                        onChange={(e) => handleSysPromptChange(e.target.value)}
                    >
                        <option value="none">프롬프트 없음</option>
                        <option value="basic">기본 프롬프트</option>
                        <option value="custom1">커스텀 프롬프트 1</option>
                    </select>
                </div>
            </div>
            {/* <div className={cx("actions")}>
                <button type="button" className={cx("apply_btn")} onClick={handleApply}>임시 적용</button>
            </div> */}
        </section>
    );
};

export default ServiceModelSettings;
