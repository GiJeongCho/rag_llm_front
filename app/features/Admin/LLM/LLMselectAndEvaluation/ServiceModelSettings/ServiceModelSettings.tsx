import { useEffect, useMemo, useState } from "react";
import classNames from "classnames/bind";
import styles from "./ServiceModelSettings.module.scss";
import { useDocGenTemplatesAll, useQaTemplatesAll, useSummaryTemplatesAll } from "../../../PromptAndLLMSettings/hooks/useTemplateQueries";
import { useModelListQuery } from "~/shared/hooks/useModelListQuery";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type Props = {
    models: string[];
    onApply?: (params: { task: string; subTask: string; model: string }) => void;
    onSystemPromptChange?: (payload: {id: number | null ; systemPrompt: string}) => void;
    onAvailableModels?: (models: string[]) => void;
    defaultModel?: string;
    currentModel?: string;
};

const ServiceModelSettings = ({ models, onApply, onSystemPromptChange, onAvailableModels, defaultModel, currentModel }: Props) => {
    const { tx } = useI18n();
    const [task, setTask] = useState("문서생성");
    const [subTask, setSubTask] = useState("출장계획서");
    const [model, setModel] = useState("");
    const [sysPromptKey, setSysPromptKey] = useState<string>("none");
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

    const mapSubtaskToCode = (label: string): string | null => {
        if (label === "business_trip" || label === "출장계획서" || label === "Business_Trip_Plan") return "business_trip";
        if (label === "report" || label === "보고서" || label === "Business_Trip_Report") return "report";
        if (label === "meeting" || label === "회의록" || label === "Meeting_Minutes") return "meeting";
        return null;
    };

    // 카테고리 정규화
    const category = useMemo(() => {
        if (task === "문서생성" || task === "doc_gen") return "doc_gen";
        if (task === "문서요약" || task === "summary") return "summary";
        if (task === "질의응답" || task === "QnA" || task === "qna") return "qna";
        return "doc_gen";
    }, [task]);

    // 템플릿 조회 (PromptAndLLMSettings와 동일 훅 재사용)
    const docEnabled = category === "doc_gen";
    const qaEnabled = category === "qna";
    const summaryEnabled = category === "summary";
    const { data: docGenTemplates } = useDocGenTemplatesAll(docEnabled);
    const { data: qaTemplates } = useQaTemplatesAll(qaEnabled);
    const { data: summaryTemplates } = useSummaryTemplatesAll(summaryEnabled);

    // 현재 선택에 따른 템플릿 목록 필터링
    const activeTemplates = useMemo(() => {
        if (category === "doc_gen") {
            const list = Array.isArray(docGenTemplates?.templates) ? docGenTemplates?.templates : [];
            const sub = subTask || "";
            const isUnset = sub.trim().length === 0;
            if (isUnset) return list;
            const code = mapSubtaskToCode(sub);
            return list.filter((t: any) => String(t?.name ?? "") === sub || String(t?.name ?? "") === code);
        }
        if (category === "qna") {
            const list = Array.isArray(qaTemplates?.templates) ? qaTemplates?.templates : [];
            return list;
        }
        if (category === "summary") {
            const list = Array.isArray(summaryTemplates?.templates) ? summaryTemplates?.templates : [];
            return list;
        }
        return [] as any[];
    }, [category, subTask, docGenTemplates, qaTemplates, summaryTemplates]);

    // 드롭다운 옵션 생성: id를 value로 사용, 라벨은 템플릿명
    const sysPromptOptions = useMemo(() => {
        const options: Array<{ value: string; label: string; systemPrompt: string }> = [];
        // 기본 옵션
        options.push({ value: "none", label: tx("프롬프트 없음", "No prompt"), systemPrompt: "" });
        const list = Array.isArray(activeTemplates) ? activeTemplates : [];
        const truncate = (s: string, n: number) => (s && s.length > n ? s.slice(0, n) + "..." : (s || ""));
        for (const t of list) {
            const val = String(t?.id ?? t?.name ?? Math.random().toString(36).slice(2));
            const name = String(t?.name ?? tx(`템플릿 ${val}`, `Template ${val}`));
            const sys = String((t?.systemPrompt ?? (t as any)?.system_prompt ?? ""));
            const label = sys ? `${name} — ${truncate(sys, 80)}` : name;
            options.push({ value: val, label, systemPrompt: sys });
        }
        return options;
    }, [activeTemplates]);

    const handleSysPromptChange = (key: string) => {
        if (typeof key !== "string") return;
        setSysPromptKey(key);
        if (!onSystemPromptChange) return;
        if (key === "none") {
            onSystemPromptChange({ id: null, systemPrompt: "" });
            return;
        }
        const found = sysPromptOptions.find((opt) => opt.value === key);
        if (found){
            const parsed = Number(key);
            const id = Number.isFinite(parsed) ? parsed : null;
            onSystemPromptChange({ id, systemPrompt: found.systemPrompt });
        }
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

    // 시스템 프롬프트 초기/변경 동기화: 로드된 옵션 중 첫 실제 템플릿을 자동 선택
    useEffect(() => {
        if (!onSystemPromptChange) return;
        const firstReal = sysPromptOptions.find((opt) => opt.value !== "none");
        if (firstReal) {
            setSysPromptKey(firstReal.value);
            const parsed = Number(firstReal.value);
            const id = Number.isFinite(parsed) ? parsed : null;
            onSystemPromptChange({ id, systemPrompt: firstReal.systemPrompt });
            return;
        }
        setSysPromptKey("none");
        onSystemPromptChange({ id: null, systemPrompt: "" });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sysPromptOptions]);

    // useEffect(() => {
    //     if (currentModel) {
    //         setModel(currentModel);
    //     }
    // }, [currentModel]);


    // 태스크/세부 태스크에 맞는 로드된 모델 목록 불러오기
    const subCode = useMemo(() => {
        if (category === 'doc_gen') {
            return mapSubtaskToCode(subTask) as 'business_trip' | 'meeting' | 'report' | undefined;
        }
        return undefined;
    }, [category, subTask]);
    const { data: modelList } = useModelListQuery(category as any, subCode as any);
    const loadedModelOptions = useMemo(() => {
        const items = Array.isArray(modelList) ? modelList : [];
        const names = items.filter((m: any) => m && m.loaded).map((m: any) => String(m.name || ""));
        return names; // 빈 배열이면 드롭다운 비움
    }, [modelList]);

    // 상단에서 계산한 로드된 모델 목록을 부모(페이지)로 전달하여 하위 섹션과 동일 목록 사용
    useEffect(() => {
        if (onAvailableModels) onAvailableModels(loadedModelOptions);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadedModelOptions]);

    // 모델 옵션이 갱신되면 기본 선택값 동기화
    useEffect(() => {
        // 로드된 모델이 없으면 선택값을 비운다
        if (loadedModelOptions.length === 0) {
            if (model !== "") {
                setModel("");
                if (onApply) onApply({ task, subTask, model: "" });
            }
            return;
        }
        // 첫 항목을 기본값으로 세팅
        if (!model || model.trim().length === 0 || !loadedModelOptions.includes(model)) {
            const preferred = loadedModelOptions[0];
            setModel(preferred);
            if (onApply) onApply({ task, subTask, model: preferred });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadedModelOptions]);

    return (
        <section className={cx('section')} aria-labelledby="service-model-settings-title">
            <h2 id="service-model-settings-title" className={cx('section_title')}>
                {tx("서비스별 모델 설정", "Service-specific model settings")}
            </h2>
            <p className={cx('description')}>{tx("여러 모델의 응답을 비교하고, 학습 시 저장된 성능 점수(ROUGE)를 확인할 수 있습니다.", "Compare responses of multiple models and check stored performance scores (ROUGE).")}</p>
            <div className={cx('flex')}>
                <div className={cx('field')}>
                    <label className={cx('label')}>{tx("태스크 선택", "Select task")}</label>
                    <select className={cx('select')} value={task} onChange={e => handleTaskChange(e.target.value)}>
                        <option value="문서생성">{tx("문서생성", "Doc generation")}</option>
                        <option value="문서요약">{tx("문서요약", "Summarization")}</option>
                        <option value="질의응답">{tx("질의응답", "Q&A")}</option>
                    </select>
                </div>

                {task === "문서생성" && (
                    <div className={cx("field")}>
                        <label className={cx("label")}>{tx("세부 태스크", "Sub task")}</label>
                        <select className={cx("select")} value={subTask} onChange={(e) => handleSubTaskChange(e.target.value)}>
                            <option value="출장계획서">{tx("출장계획서", "Business trip plan")}</option>
                            <option value="회의록">{tx("회의록", "Meeting minutes")}</option>
                            <option value="보고서">{tx("보고서", "Report")}</option>
                        </select>
                    </div>
                )}

                <div className={cx("field")}>
                    <label className={cx("label")}>{tx("모델 선택", "Select model")}</label>
                    <select className={cx("select")} value={model} onChange={(e) => handleModelChange(e.target.value)}>
                        {loadedModelOptions.map((m) => (
                            <option key={`svc-model-${m}`} value={m}>{m}</option>
                        ))}
                        {loadedModelOptions.length === 0 && (
                            <option value="" disabled>{tx("로드된 모델 없음", "No loaded models")}</option>
                        )}
                    </select>
                </div>
            </div>
            <div className={cx('card_header')}>
                <div>
                    <div className={cx("card_title")} id="sys-select-title">{tx("시스템 프롬프트 선택", "Select system prompt")}</div>
                    <select
                        className={cx("prompt_select")}
                        value={sysPromptKey}
                        onChange={(e) => handleSysPromptChange(e.target.value)}
                    >
                        {sysPromptOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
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
