import styles from "./TaskSelector.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

import React from "react";
type Props = {
    task: string;
    setTask: (val: string) => void;
};

const TaskSelector = ({ task, setTask }: Props) => {
    const { tx } = useI18n();
    return (
        <div>
            <label>{tx("테스크 선택", "Select task")}</label>
            {/* CHANGED: Removed the placeholder '선택하세요' option per request. */}
            <select value={task} onChange={(e) => {
                console.log("선택된 테스크:", e.target.value);
                setTask(e.target.value);
            }}>
                <option value="QnA">QnA</option>
                <option value="summary">{tx("문서요약", "Summarization")}</option>
                <option value="doc_gen">{tx("문서생성", "Doc generation")}</option>
            </select>
        </div>
    );
};

export default TaskSelector;

