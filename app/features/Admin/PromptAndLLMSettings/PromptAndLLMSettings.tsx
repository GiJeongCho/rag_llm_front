import { useEffect, useMemo, useState } from "react";
import classNames from "classnames/bind";
import styles from "./PromptAndLLMSettings.module.scss";

import TaskSelector from "./TaskSelector/TaskSelector";
import SubTaskSelector from "./SubTaskSelector/SubTaskSelector";
import SystemPromptSettings from "./SystemPromptSettings/SystemPromptSettings";
import Labels from "./Labels/Labels";
import type { LabelItem } from "./Labels/Labels";
import Model from "./Model/Model";
import { useCreatePrompt, useListPrompts } from "./hooks/usePromptMutations";
import { useDocGenTemplatesAll, useQaTemplatesAll, useSummaryTemplatesAll } from "./hooks/useTemplateQueries";
import type { VariableItemType } from "~/api/api";
import PromptList from "./PromptList/PromptList";
import Modal from "~/shared/ui/Modal/Modal";

const cx = classNames.bind(styles);

// type 추가
const initialItemsFor = (subTask: string): LabelItem[] => {
    if (subTask === "출장계획서" || subTask === "travel_plan") {
        return [
            { name: "제목", value: "", type: "text" },
            { name: "일정", value: "", type: "date-range" },
            { name: "작성자", value: "", type: "text" },
            { name: "출장지", value: "", type: "text" },
            { name: "내용 및 요청 사항", value: "", multiline: true, type: "textarea" },
        ];
    }
    if (subTask === "보고서" || subTask === "report") {
        return [
            { name: "제목", value: "", type: "text" },
            { name: "보고 일시", value: "", type: "date-range" },
            { name: "작성자", value: "", type: "text" },
            { name: "내용 및 요청사항", value: "", multiline: true, type: "textarea" },
        ];
    }
    if (subTask === "회의록" || subTask === "meeting_minutes") {
        return [
            { name: "제목", value: "", type: "text" },
            { name: "회의일시", value: "", type: "date-range" },
            { name: "작성자", value: "", type: "text" },
            { name: "참여자", value: "", type: "text" },
            { name: "내용 및 요청 사항", value: "", multiline: true, type: "textarea" },
        ];
    }
    return [];
};

const mapSubtaskToCode = (label: string): string | null => {
    if (label === "travel_plan" || label === "출장계획서") return "travel_plan";
    if (label === "report" || label === "보고서") return "report";
    if (label === "meeting_minutes" || label === "회의록") return "meeting_minutes";
    return null;
};

const PromptAndLLMSettings = () => {
    const [task, setTask] = useState("");
    const [subTask, setSubTask] = useState("");
    const [model, setModel] = useState("");

    const [items, setItems] = useState<LabelItem[]>([]);
    const [showList, setShowList] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
    const [isUnsavedConfirmOpen, setIsUnsavedConfirmOpen] = useState(false);
    const [isFreshPrompt, setIsFreshPrompt] = useState(false);
    const [systemPromptDraft, setSystemPromptDraft] = useState<string>("");

    const handleChangeSubTask = (value: string) => {
        setSubTask(value);
        setItems(initialItemsFor(value));
        setSelectedTemplate(null);
    };

    const onItemChange = (name: string, value: string) => {
        setItems((prev) => prev.map((it) => (it.name === name ? { ...it, value } : it)));
    };

    // NEW: handle description/type/delete updates from Labels component
    const onChangeDescription = (name: string, desc: string) => {
        setItems((prev) => prev.map((it) => (it.name === name ? { ...it, description: desc } : it)));
    };

    const onChangeType = (name: string, type?: LabelItem["type"]) => {
        setItems((prev) => prev.map((it) => (it.name === name ? { ...it, type } : it)));
    };

    const onDelete = (name: string) => {
        setItems((prev) => prev.filter((it) => it.name !== name));
    };

    const systemPrompt = useMemo(() => {
        if (!items.length) return "";
        return items
            .filter((it) => it.value && it.value.trim().length > 0)
            .map((it) => `${it.name}: ${it.value}`)
            .join("\n");
    }, [items]);

    let normalizedTask = "";
    if (task) {
        normalizedTask = task.replace(/\s/g, "");
    }
    const isDocGen = task === "doc_gen" || normalizedTask === "문서생성";
    const showSubTask = isDocGen;
    let category = task;
    if (isDocGen) {
        category = "doc_gen";
    }
    const subtaskCode = mapSubtaskToCode(subTask) ?? null;
    const { data: promptList } = useListPrompts("doc_gen", subtaskCode, showList && !!subtaskCode && isDocGen);
    const docEnabled = isDocGen;
    const qaEnabled = category === "QnA" || category === "qa";
    const summaryEnabled = category === "summary";
    const { data: docGenTemplates } = useDocGenTemplatesAll(docEnabled);
    const { data: qaTemplates } = useQaTemplatesAll(qaEnabled);
    const { data: summaryTemplates } = useSummaryTemplatesAll(summaryEnabled);

    // API 템플릿을 현재 선택과 매칭
    const activeTemplate = useMemo(() => {
        if (isDocGen) {
            // 서브태스크 이름/코드로 템플릿 선택 (name 매칭)
            const name = subTask || "";
            const list = docGenTemplates?.templates ?? [];
            return list.find((t) => t.name === name || t.name === mapSubtaskToCode(name));
        }
        if (category === "QnA" || category === "qa") {
            const list = qaTemplates?.templates ?? [];
            return list[0];
        }
        if (category === "summary") {
            const list = summaryTemplates?.templates ?? [];
            return list[0];
        }
        return undefined;
    }, [isDocGen, subTask, docGenTemplates, category, qaTemplates, summaryTemplates]);

    // 시스템 프리뷰 텍스트: 선택된 템플릿 우선
    const systemPromptPreview = isFreshPrompt ? "" : (selectedTemplate?.system_prompt ?? activeTemplate?.system_prompt ?? "");
    const [docPrompt, setDocPrompt] = useState<string>("");

    const mapVariablesToLabels = (vars: VariableItemType[] | undefined): LabelItem[] => {
        if (!vars || !Array.isArray(vars)) return [];
        const typeMap: Record<string, LabelItem["type"]> = {
            text: "text",
            textarea: "textarea",
            date: "date",
            datetime: "date",
            number: "number",
            daterange: "date-range",
        };
        const mapped = vars.map((v) => ({
            name: v.key,
            value: "",
            description: v.description,
            type: typeMap[v.type] ?? "text",
        }));
        const hasContent = mapped.some((m) => m.name === "내용 및 요청 사항" || m.name === "내용 및 요청사항");
        if (!hasContent) mapped.push({ name: "내용 및 요청 사항", value: "", type: "textarea", description: "" });
        return mapped;
    };
    const koreanNameFor = (sub: string): string => {
        if (sub === "travel_plan" || sub === "출장계획서") return "출장계획서";
        if (sub === "meeting_minutes" || sub === "회의록" || sub === "meeting") return "회의록";
        if (sub === "report" || sub === "보고서") return "보고서";
        if (sub === "business_trip") return "출장계획서";
        return sub || "";
    };

    // 레이블 자동 채우기 (doc_gen 변수 -> Labels) - 선택된 템플릿이 없을 때만 활성 템플릿 기반으로 세팅
    useEffect(() => {
        if (!isDocGen) return;
        if (selectedTemplate) return;
        if (isFreshPrompt) return; // 새 프롬프트 모드에서는 자동 채우기 방지
        const doc = activeTemplate as any;
        if (!doc || !("variables" in (doc as any))) return;
        const vars = (doc as any).variables as VariableItemType[];
        if (!Array.isArray(vars)) return;
        const mapped: LabelItem[] = vars.map((v) => {
            const typeMap: Record<string, LabelItem["type"]> = {
                text: "text",
                textarea: "textarea",
                date: "date",
                datetime: "date",
                number: "number",
                daterange: "date-range",
            };
            const t = typeMap[v.type] ?? "text";
            return { name: v.key, value: v.value ?? "", description: v.description, type: t };
        });
        const hasContent = mapped.some((m) => m.name === "내용 및 요청 사항" || m.name === "내용 및 요청사항");
        if (!hasContent) {
            mapped.push({ name: "내용 및 요청 사항", value: "", type: "textarea" });
        }
        if (mapped.length > 0) setItems(mapped);
    }, [isDocGen, activeTemplate, selectedTemplate, isFreshPrompt]);

    // 태스크가 문서생성이 아닌 경우 선택 템플릿 초기화
    useEffect(() => {
        if (!isDocGen && selectedTemplate) {
            setSelectedTemplate(null);
        }
    }, [isDocGen, selectedTemplate]);
    const createPrompt = useCreatePrompt("doc_gen", subtaskCode);

    return (
        <div className={cx("container")}>
            <h1>프롬프트 및 LLM 서비스 설정</h1>

            <div>
                <label>LLM 서비스 설정</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                    <TaskSelector task={task} setTask={setTask} />
                    {showSubTask && (
                        <SubTaskSelector subTask={subTask} setSubTask={handleChangeSubTask} />
                    )}
                    <Model model={model} setModel={setModel} />
                </div>
            </div>

            <div className={cx("promptSection")}>
                {!showList ? (
                    <div>
                        {(isDocGen || selectedTemplate) && (
                            <div className={cx("templateBadge")}>
                                <span className={cx("badge")}>{koreanNameFor(selectedTemplate?.name || subTask)}</span>
                            </div>
                        )}
                        <div className={cx("promptSetting")}>
                            <SystemPromptSettings
                                value={systemPromptDraft || systemPrompt}
                                onShowList={() => setShowList(true)}
                                readOnly={false}
                                systemPromptPreview={systemPromptPreview}
                                templateBadgeLabel={koreanNameFor(selectedTemplate?.name || subTask)}
                                onChangeText={(t) => setSystemPromptDraft(t)}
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
                                onAddLabel={(label) => {
                                    setItems((prev) => [...prev, label]);
                                }}
                                onRename={(prevName, nextName) => {
                                    if (prevName === "내용 및 요청 사항" || prevName === "내용 및 요청사항") return;
                                    setItems((prev) => prev.map((it) => it.name === prevName ? { ...it, name: nextName } : it));
                                }}
                            />
                        )}
                    </div>
                ) : (
                    <PromptList
                        templates={isDocGen ? (docGenTemplates?.templates ?? []) : (category === "summary" ? (summaryTemplates?.templates ?? []) : (qaTemplates?.templates ?? []))}
                        onSelect={(tpl) => {
                            // 시스템 프롬프트 프리뷰는 자동 갱신됨(activeTemplate 의존)
                            // 라벨은 선택된 템플릿 변수로 교체
                            setSelectedTemplate(tpl);
                            setIsFreshPrompt(false);
                            if ((tpl as any).variables && Array.isArray((tpl as any).variables)) {
                                const vars = (tpl as any).variables as VariableItemType[];
                                const mapped: LabelItem[] = vars.map((v) => {
                                    const typeMap: Record<string, LabelItem["type"]> = {
                                        text: "text",
                                        textarea: "textarea",
                                        date: "date",
                                        number: "number",
                                        datetime: "date",
                                        daterange: "date-range",
                                    };
                                    const t = typeMap[v.type] ?? "text";
                                    return { name: v.key, value: v.value ?? "", description: v.description, type: t };
                                });
                                const hasContent = mapped.some((m) => m.name === "내용 및 요청 사항" || m.name === "내용 및 요청사항");
                                if (!hasContent) mapped.push({ name: "내용 및 요청 사항", value: "", type: "textarea" });
                                setItems(mapped);
                            }
                            setShowList(false);
                        }}
                        onClose={() => setShowList(false)}
                    />
                )}

                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button className={cx("newPrompt")} onClick={() => {
                        const hasUnsaved = ((systemPromptDraft || systemPrompt) && (systemPromptDraft || systemPrompt).trim().length > 0) || items.some(it => (it.value ?? "").trim().length > 0);
                        if (hasUnsaved) {
                            setIsUnsavedConfirmOpen(true);
                            return;
                        }
                        // 바로 초기화 실행 (목록으로 가지 않고 빈 상태로 시작)
                        setSelectedTemplate(null);
                        if (isDocGen) {
                            const src: any = activeTemplate;
                            if (src && Array.isArray(src?.variables)) {
                                setItems(mapVariablesToLabels(src.variables as VariableItemType[]));
                            } else {
                                setItems(initialItemsFor(subTask));
                            }
                        } else {
                            setItems([]);
                        }
                        setIsFreshPrompt(true);
                        setSystemPromptDraft("");
                    }}>
                        새 프롬프트
                    </button>
                    <button
                        className={cx("saveBtn")}
                        onClick={() => {
                            if (!showSubTask || !subtaskCode) return;
                            const body = {
                                title: `${subTask} 기본 프롬프트`,
                                prompt: systemPromptDraft || systemPrompt,
                                variables: [],
                            };
                            createPrompt.mutate(body);
                        }}
                    >
                        저장
                    </button>
                </div>
            </div>

            <Modal
                isOpen={isUnsavedConfirmOpen}
                onClose={() => setIsUnsavedConfirmOpen(false)}
                title="저장되지 않은 변경사항"
                size="sm"
            >
                <div>작성 중인 내용이 저장되지 않았습니다. 계속 진행하시겠습니까?</div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
                    <button className={cx("unSaveCancleBtn")} onClick={() => setIsUnsavedConfirmOpen(false)}>취소</button>
                    <button
                        className={cx("unSaveOkBtn")}
                        onClick={() => {
                            setIsUnsavedConfirmOpen(false);
                            setSelectedTemplate(null);
                            if (isDocGen) {
                                const src: any = activeTemplate;
                                if (src && Array.isArray(src?.variables)) {
                                    setItems(mapVariablesToLabels(src.variables as VariableItemType[]));
                                } else {
                                    setItems(initialItemsFor(subTask));
                                }
                            } else {
                                setItems([]);
                            }
                            setIsFreshPrompt(true);
                            setSystemPromptDraft("");
                        }}>계속</button>
                </div>
            </Modal>

        </div>
    );
}
export default PromptAndLLMSettings;