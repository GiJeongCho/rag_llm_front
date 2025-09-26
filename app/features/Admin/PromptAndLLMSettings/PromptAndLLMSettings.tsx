import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import api from "~/api";

const cx = classNames.bind(styles);

// type 추가
const initialItemsFor = (subTask: string): LabelItem[] => {
    if (subTask === "출장계획서" || subTask === "business_trip") {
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
    if (subTask === "회의록" || subTask === "meeting") {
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
    if (label === "business_trip" || label === "출장계획서") return "business_trip";
    if (label === "report" || label === "보고서") return "report";
    if (label === "meeting" || label === "회의록") return "meeting";
    return null;
};

const PromptAndLLMSettings = () => {
    // 기본값을 QnA로 설정하여 새로고침 시 선택 상태와 내부 상태가 일치하도록 함
    const [task, setTask] = useState("QnA");
    const [subTask, setSubTask] = useState("");
    const [model, setModel] = useState("");

    const [items, setItems] = useState<LabelItem[]>([]);
    const [showList, setShowList] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
    const [isUnsavedConfirmOpen, setIsUnsavedConfirmOpen] = useState(false);
    const [isFreshPrompt, setIsFreshPrompt] = useState(false);
    const [systemPromptDraft, setSystemPromptDraft] = useState<string>("");
    const [saving, setSaving] = useState<boolean>(false);
    const queryClient = useQueryClient();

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

    // NOTE: system prompt should come from selected/template or user draft.
    // Labels (items) are mapped into `docPrompt` (user prompt) and must not populate system prompt.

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
    // 템플릿/시스템 프롬프트는 목록 UI를 연 경우에만 로드하도록 함
    const { data: docGenTemplates } = useDocGenTemplatesAll(docEnabled && showList);
    const { data: qaTemplates } = useQaTemplatesAll(qaEnabled && showList);
    const { data: summaryTemplates } = useSummaryTemplatesAll(summaryEnabled && showList);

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

    // Sync labels to docPrompt: format as "이름: 값" per line when items change
    useEffect(() => {
        if (!isDocGen) return;
        const lines = items
            .filter(it => it.value !== undefined && String(it.value).trim().length > 0)
            .map(it => `${it.name}: ${it.value}`);
        setDocPrompt(lines.join("\n"));
    }, [items, isDocGen]);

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
        const mapped = vars.map((v, i) => {
            const key = v?.key ?? `var_${i}`;
            const t = typeMap[String(v?.type ?? "text")] ?? "text";
            return {
                name: key,
                value: v?.value ?? "",
                description: v?.description ?? "",
                type: t,
            };
        });
        const hasContent = mapped.some((m) => m.name === "내용 및 요청 사항" || m.name === "내용 및 요청사항");
        if (!hasContent) mapped.push({ name: "내용 및 요청 사항", value: "", type: "textarea", description: "" });
        return mapped;
    };
    const koreanNameFor = (sub: string): string => {
        if (sub === "business_trip" || sub === "출장계획서") return "출장계획서";
        if (sub === "meeting" || sub === "회의록") return "회의록";
        if (sub === "report" || sub === "보고서") return "보고서";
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
        const typeMap: Record<string, LabelItem["type"]> = {
            text: "text",
            textarea: "textarea",
            date: "date",
            datetime: "date",
            number: "number",
            daterange: "date-range",
        };
        const mapped: LabelItem[] = vars.map((v, i) => {
            const key = v?.key ?? `var_${i}`;
            const t = typeMap[String(v?.type ?? "text")] ?? "text";
            return { name: key, value: v?.value ?? "", description: v?.description ?? "", type: t } as LabelItem;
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

    // PromptList에 전달할 템플릿: 로딩중이거나 없다면 undefined로 전달하여
    // PromptList가 자체적으로 API를 호출하도록 함(빈 배열을 전달하면 호출이 비활성화됨).
    const templatesToPass = isDocGen
        ? (docGenTemplates?.templates ?? undefined)
        : (category === "summary" ? (summaryTemplates?.templates ?? undefined) : (qaTemplates?.templates ?? undefined));

    // 현재 선택된 태스크/세부태스크에 맞춰 목록 필터링 (doc_gen만 세부태스크 기준 필터)
    const filteredTemplates = useMemo(() => {
        if (!templatesToPass) return undefined;
        if (!isDocGen) return templatesToPass;
        const name = subTask || "";
        const isUnset = name.trim().length === 0 || /선택/.test(name);
        if (isUnset) return templatesToPass; // 세부테스크 미선택 시 전체 목록
        const code = mapSubtaskToCode(name);
        return templatesToPass.filter((t: any) => t?.name === name || t?.name === code);
    }, [templatesToPass, isDocGen, subTask]);

    // Normalize templates so required fields (name, system_prompt) are non-undefined for PromptList
    const normalizedTemplates = filteredTemplates?.map((t: any) => {
        const vars = Array.isArray(t?.variables)
            ? t.variables.map((v: any) => ({
                type: v?.type ?? "text",
                key: v?.key ?? "",
                description: v?.description ?? "",
                value: v?.value ?? "",
            }))
            : undefined;
        return {
            id: t?.id ?? `tpl_${Math.random().toString(36).slice(2, 8)}`,
            name: t?.name ?? `템플릿 ${t?.id ?? "?"}`,
            system_prompt: t?.system_prompt ?? "",
            user_prompt: t?.user_prompt ?? null,
            variables: vars,
        };
    }) as undefined | Array<{
        id: string | number;
        name: string;
        system_prompt: string;
        user_prompt?: string | null;
        variables?: Array<{ type: string; key: string; description: string; value?: string | null }>;
    }>;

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
                                value={systemPromptDraft || ""}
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
                        category={category}
                        templates={normalizedTemplates}
                        enabled={showList}
                        onSelect={(tpl) => {
                            // 시스템 프롬프트 프리뷰는 자동 갱신됨(activeTemplate 의존)
                            // 라벨은 선택된 템플릿 변수로 교체
                            setSelectedTemplate(tpl);
                            setIsFreshPrompt(false);
                            if ((tpl as any).variables && Array.isArray((tpl as any).variables)) {
                                const vars = (tpl as any).variables as VariableItemType[];
                                const typeMap: Record<string, LabelItem["type"]> = {
                                    text: "text",
                                    textarea: "textarea",
                                    date: "date",
                                    number: "number",
                                    datetime: "date",
                                    daterange: "date-range",
                                };
                                const mapped: LabelItem[] = vars.map((v, i) => {
                                    const key = v?.key ?? `var_${i}`;
                                    const t = typeMap[String(v?.type ?? "text")] ?? "text";
                                    return { name: key, value: v?.value ?? "", description: v?.description ?? "", type: t } as LabelItem;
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
                        const draftOrEmpty = systemPromptDraft || "";
                        const hasUnsaved = (draftOrEmpty && draftOrEmpty.trim().length > 0) || items.some(it => (it.value ?? "").trim().length > 0);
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
                        disabled={saving}
                        onClick={async () => {
                            // 문서생성(doc_gen): 기존 로직 유지
                            if (isDocGen) {
                                if (!showSubTask || !subtaskCode) return;
                                const body = {
                                    title: `${subTask} 기본 프롬프트`,
                                    prompt: systemPromptDraft || "",
                                    variables: [],
                                };
                                createPrompt.mutate(body);
                                return;
                            }

                            // QnA/요약: 선택(또는 활성) 템플릿이 있으면 업데이트, 없으면 현재 카테고리로 생성
                            try {
                                setSaving(true);
                                const systemPrompt = (systemPromptDraft || systemPromptPreview || "").trim();
                                const userPrompt = (docPrompt || "").trim();

                                const isQa = category === "QnA" || category === "qa";
                                const isSummary = category === "summary";
                                const selectedIdCandidate = (selectedTemplate && (selectedTemplate as any).id) ?? (activeTemplate && (activeTemplate as any).id);
                                const selectedId = Number(selectedIdCandidate);
                                const hasSelected = Number.isFinite(selectedId);

                                if (isQa) {
                                    if (hasSelected) {
                                        await api.v1.updateQaTemplateRouteV1QaTemplateTemplateIdPut(selectedId, { system_prompt: systemPrompt, user_prompt: userPrompt || null });
                                    } else {
                                        await api.v1.createQaSystemPromptV1QaTemplatePost({ system_prompt: systemPrompt, user_prompt: userPrompt || null });
                                    }
                                    await queryClient.invalidateQueries({ queryKey: ["templates", "qa", "all"] });
                                }

                                if (isSummary) {
                                    if (hasSelected) {
                                        await api.v1.updateSummaryTemplateRouteV1SummaryTemplateTemplateIdPut(selectedId, { system_prompt: systemPrompt, user_prompt: userPrompt });
                                    } else {
                                        await api.v1.createQaSystemPromptV1SummaryTemplatePost({ system_prompt: systemPrompt, user_prompt: userPrompt });
                                    }
                                    await queryClient.invalidateQueries({ queryKey: ["templates", "summary", "all"] });
                                }
                            } catch (e) {
                                // 실패 시 간단히 콘솔에 로깅 (추후 토스트로 대체 가능)
                                console.error(e);
                            } finally {
                                setSaving(false);
                            }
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