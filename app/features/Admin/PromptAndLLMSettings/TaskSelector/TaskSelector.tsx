import styles from "./TaskSelector.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

import React from "react";
type Props = {
    task: string;
    setTask: (val: string) => void;
};

const TaskSelector = ({ task, setTask }: Props) => {
    return (
        <div>
            <label>테스크 선택</label>
            <select value={task} onChange={(e) => {
                console.log("선택된 테스크:", e.target.value);
                setTask(e.target.value);
            }}>
                <option value="">선택하세요</option>
                <option value="QnA">QnA</option>
                <option value="summary">문서요약</option>
                <option value="doc_gen">문서생성</option>
            </select>
        </div>
    );
};

export default TaskSelector;

