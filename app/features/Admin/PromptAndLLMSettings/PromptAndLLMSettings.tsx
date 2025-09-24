import { useMemo, useState } from "react";
import classNames from "classnames/bind";
import styles from "./PromptAndLLMSettings.module.scss";

import TaskSelector from "./TaskSelector/TaskSelector";
import SubTaskSelector from "./SubTaskSelector/SubTaskSelector";
import SystemPromptSettings from "./SystemPromptSettings/SystemPromptSettings";
import Labels from "./Labels/Labels";
import type { LabelItem } from "./Labels/Labels";
import Model from "./Model/Model";
import { useCreatePrompt, useListPrompts } from "./hooks/usePromptMutations";
import PromptList from "./PromptList/PromptList";

const cx = classNames.bind(styles);

const initialItemsFor = (subTask: string): LabelItem[] => {
    if (subTask === "출장계획서" || subTask === "travel_plan") {
        return [
            { name: "제목", value: "", },
            { name: "일정", value: "", },
            { name: "작성자", value: "", },
            { name: "출장지", value: "", },
            { name: "내용 및 요청 사항", value: "", multiline: true },
        ];
    }
    if (subTask === "보고서" || subTask === "report") {
        return [
            { name: "제목", value: "", },
            { name: "보고 일시", value: "" },
            { name: "작성자", value: "" },
            { name: "내용 및 요청사항", value: "", multiline: true },
        ];
    }
    if (subTask === "회의록" || subTask === "meeting_minutes") {
        return [
            { name: "제목", value: "", },
            { name: "회의일시", value: "" },
            { name: "작성자", value: "" },
            { name: "참여자", value: "" },
            { name: "내용 및 요청 사항", value: "", multiline: true },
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

    const handleChangeSubTask = (value: string) => {
        setSubTask(value);
        setItems(initialItemsFor(value));
    };

    const onItemChange = (name: string, value: string) => {
        setItems((prev) => prev.map((it) => (it.name === name ? { ...it, value } : it)));
    };

    const systemPrompt = useMemo(() => {
        if (!items.length) return "";
        return items
            .filter((it) => it.value && it.value.trim().length > 0)
            .map((it) => `${it.name}: ${it.value}`)
            .join("\n");
    }, [items]);

    const normalizedTask = task ? task.replace(/\s/g, "") : "";
    const isDocGen = task === "doc_gen" || normalizedTask === "문서생성";
    const showSubTask = isDocGen;
    const category = isDocGen ? "doc_gen" : task;
    const subtaskCode = mapSubtaskToCode(subTask) ?? null;
    const { data: promptList } = useListPrompts("doc_gen", subtaskCode, showList && !!subtaskCode && isDocGen);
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
                        <div className={cx("promptSetting")}>
                            <SystemPromptSettings
                                value={systemPrompt}
                                onShowList={() => setShowList(true)}
                                readOnly={showSubTask}
                            />
                        </div>
                        {showSubTask && subTask && (
                            <Labels items={items} onChange={onItemChange} />
                        )}
                    </div>
                ) : (
                    <PromptList onAdd={() => setShowList(false)} />
                )}

                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button
                        className={cx("saveBtn")}
                        onClick={() => {
                            if (!showSubTask || !subtaskCode) return;
                            const body = {
                                title: `${subTask} 기본 프롬프트`,
                                prompt: systemPrompt,
                                variables: [],
                            };
                            createPrompt.mutate(body);
                        }}
                    >
                        저장
                    </button>
                </div>
            </div>

        </div>
    );
}
export default PromptAndLLMSettings;