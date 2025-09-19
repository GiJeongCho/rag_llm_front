import classNames from "classnames/bind";
import styles from "./LearningParamsSection.module.scss";
import { useState } from "react";

const cx = classNames.bind(styles);

const LearningParamsSection = () => {
    const [baseModel, setBaseModel] = useState("");
    const [modelName, setModelName] = useState("");
    const [systemPrompt, setSystemPrompt] = useState("");

    return (
        <section className={cx("section")} aria-labelledby="learn-params-title">
            <h2 id="learn-params-title" className={cx("title")}>
                기본 학습 파라미터
            </h2>
            <div className={cx("field")}>
                <label className={cx("label")}>학습 대상 모델</label>
                <select className={cx("select")} value={baseModel} onChange={(e) => setBaseModel(e.target.value)}>
                    <option value="">학습 대상 모델을 선택해주세요.</option>
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>모델 이름</label>
                    <p>영어로 입력해주세요.</p>
                </div>
                <input className={cx("input")} value={modelName} onChange={(e) => setModelName(e.target.value)} placeholder="저장할 모델 이름을 입력해주세요." />
            </div>
            <div className={cx("field")}>
                <label className={cx("label")}>시스템 프롬프트</label>
                <select className={cx("select")} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)}>
                    <option value="">시스템 프롬프트를 선택해주세요.</option>
                </select>
            </div>
        </section>
    );
};

export default LearningParamsSection;


