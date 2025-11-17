import classNames from "classnames/bind";
import styles from "./TaskSection.module.scss";
import { useState } from "react";

const cx = classNames.bind(styles);

type Props = {
    onChange?: (values: { task: string; subTask: string }) => void;
};

const TaskSection = ({ onChange }: Props) => {
    const [task, setTask] = useState("문서생성");
    const [subTask, setSubTask] = useState("출장계획서");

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
            <h2 id="task-section-title" className={cx("title")}>테스크 선택</h2>

            <div className={cx("field")}>
                <label className={cx("label")}>테스크</label>
                <select className={cx("select")} value={task} onChange={(e) => handleTask(e.target.value)}>
                    <option value="doc_gen">문서생성</option>
                    <option value="summary">문서요약</option>
                    <option value="qna">QnA</option>
                </select>
            </div>
            <div className={cx("field")}>
                <label className={cx("label")}>세부 테스크</label>
                <select className={cx("select")} value={subTask} onChange={(e) => handleSubTask(e.target.value)}>
                    <option value="">(선택안함)</option>
                    <option value="travel_plan">출장계획서</option>
                    <option value="report">보고서</option>
                    <option value="meeting_minutes">회의록</option>
                </select>
            </div>

        </section>
    );
};

export default TaskSection;


