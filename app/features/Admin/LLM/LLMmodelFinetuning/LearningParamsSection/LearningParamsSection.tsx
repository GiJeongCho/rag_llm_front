import classNames from "classnames/bind";
import styles from "./LearningParamsSection.module.scss";
import { useState } from "react";

const cx = classNames.bind(styles);

type Props = {
    onChange?: (v: { baseModelName: string; saveModelName: string; systemPrompt: string }) => void;
};

const LearningParamsSection = ({ onChange }: Props) => {
    const [baseModel, setBaseModel] = useState("");
    const [modelName, setModelName] = useState("");
    const [systemPrompt, setSystemPrompt] = useState("You are a helpful assistant.");

    return (
        <section className={cx("section")} aria-labelledby="learn-params-title">
            <h2 id="learn-params-title" className={cx("title")}>
                기본 학습 파라미터
            </h2>
            <div className={cx("field")}>
                <label className={cx("label")}>학습 대상 모델</label>
                <select className={cx("select")} value={baseModel} onChange={(e) => { const v = e.target.value; setBaseModel(v); if (onChange) onChange({ baseModelName: v, saveModelName: modelName, systemPrompt }); }}>
                    <option value="">학습 대상 모델을 선택해주세요.</option>
                    <option value="gpt-oss-20b">gpt-oss-20b</option>
                    <option value="Qwen2.5-7B-Instruct-1M">Qwen2.5-7B-Instruct-1M</option>
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>모델 이름</label>
                    <p>공백 없이 입력해주세요.</p>
                </div>
                <input className={cx("input")} value={modelName} onChange={(e) => { const v = e.target.value; setModelName(v); if (onChange) onChange({ baseModelName: baseModel, saveModelName: v, systemPrompt }); }} placeholder="저장할 모델 이름을 입력해주세요." />
            </div>
            <div className={cx("field")}>
                <label className={cx("label")}>시스템 프롬프트</label>
                <select className={cx("select")} value={systemPrompt} onChange={(e) => { const v = e.target.value; setSystemPrompt(v); if (onChange) onChange({ baseModelName: baseModel, saveModelName: modelName, systemPrompt: v }); }}>
                    <option value="You are a helpful assistant.">You are a helpful assistant.</option>
                    <option value="Answer concisely and accurately.">Answer concisely and accurately.</option>
                    <option value="Follow the company style guide strictly.">Follow the company style guide strictly.</option>
                </select>
            </div>
            <div className={cx("field")}>
                <label className={cx("label")}>데이터셋 다운로드</label>
                <div className={cx("dataset_down")}>
                    <p>sdfsdfdsfdsfdsf</p>
                    <button className={cx("dataset_down_btn")}>저장</button>
                </div>
            </div>
            {/* 상위 전달 */}
            <input type="hidden" value={baseModel + modelName + systemPrompt} onChange={() => { }}
                aria-hidden
                onFocus={() => { }}
                onBlur={() => { }}
            />
        </section>
    );
};

export default LearningParamsSection;


