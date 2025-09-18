import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./ServiceModelSettings.module.scss";

const cx = classNames.bind(styles);

type Props = {
    models: string[];
    onApply?: (params: { task: string; subTask: string; model: string }) => void;
};

const ServiceModelSettings = ({ models, onApply }: Props) => {
    const [task, setTask] = useState("문서생성");
    const [subTask, setSubTask] = useState("출장계획서");
    const [model, setModel] = useState(models[0] || "");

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
                        <option value="Qwen2.5-7B-Instruct-1M" disabled>Qwen2.5-7B-Instruct-1M</option>
                        <option value="gpt-oss-20b" disabled>gpt-oss-20b</option>
                    </select>
                </div>
            </div>
            <div className={cx("actions")}>
                <button type="button" className={cx("apply_btn")} onClick={handleApply}>적용</button>
            </div>
        </section>
    );
};

export default ServiceModelSettings;
