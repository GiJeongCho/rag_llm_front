import classNames from "classnames/bind";
import styles from "./TaskSection.module.scss";
import React, { useState } from "react";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type Props = {
    onChange?: (values: { task: string; subTask: string }) => void;
};

const TaskSection = ({ onChange }: Props) => {
    const { tx } = useI18n();
    const [task, setTask] = useState("doc_gen");
    const [subTask, setSubTask] = useState("");

    const handleTask = (value: string) => {
        setTask(value);
        if (onChange) onChange({ task: value, subTask });
    };

    const handleSubTask = (value: string) => {
        setSubTask(value);
        if (onChange) onChange({ task, subTask: value });
    };

    return (
        <section className={cx("section")} aria-labelledby="task-section-title">
            <h2 id="task-section-title" className={cx("title")}>{tx("테스크 선택", "Select task")}</h2>

            <div className={cx("field")}>
                <label className={cx("label")}>{tx("테스크", "Task")}</label>
                <select className={cx("select")} value={task} onChange={(e) => handleTask(e.target.value)}>
                    <option value="doc_gen">{tx("문서생성", "Doc generation")}</option>
                    <option value="summary">{tx("문서요약", "Summarization")}</option>
                    <option value="qna">QnA</option>
                </select>
            </div>
            <div className={cx("field")}>
                <label className={cx("label")}>{tx("세부 테스크", "Sub task")}</label>
                <select className={cx("select")} value={subTask} onChange={(e) => handleSubTask(e.target.value)}>
                    <option value="">{tx("(선택안함)", "(None)")}</option>
                    <option value="travel_plan">{tx("출장계획서", "Business trip plan")}</option>
                    <option value="report">{tx("보고서", "Report")}</option>
                    <option value="meeting_minutes">{tx("회의록", "Meeting minutes")}</option>
                </select>
            </div>

        </section>
    );
};

export default React.memo(TaskSection);


