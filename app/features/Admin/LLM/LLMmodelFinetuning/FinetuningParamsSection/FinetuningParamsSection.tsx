import classNames from "classnames/bind";
import styles from "./FinetuningParamsSection.module.scss";
import { useEffect, useState } from "react";

const cx = classNames.bind(styles);

type Props = {
    onChange?: (v: {
        batchSize: number;
        epochs: number;
        learningRate: number;
        tuningType: string;
        quantizationBits?: number | null;
        overfittingPrevention: boolean;
    }) => void;
};

const FinetuningParamsSection = ({ onChange }: Props) => {
    const [batchSize, setBatchSize] = useState(4);
    const [epochs, setEpochs] = useState(3);
    const [learningRate, setLearningRate] = useState(0.0002);
    const [tuningType, setTuningType] = useState("QLORA");
    const [nbits, setNbits] = useState("8");
    const [overfitGuard, setOverfitGuard] = useState(true);

    useEffect(() => {
        const quantizationBits = tuningType === "QLORA" ? Number(nbits) : null;
        if (onChange) {
            onChange({ batchSize, epochs, learningRate, tuningType, quantizationBits, overfittingPrevention: overfitGuard });
        }
    }, [batchSize, epochs, learningRate, tuningType, nbits, overfitGuard]);

    return (
        <section className={cx("section")} aria-labelledby="finetune-params-title">
            <h2 id="finetune-params-title" className={cx("title")}>
                파인튜닝 파라미터
            </h2>

            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Batch size</label>
                    <p>한 번에 학습에 넣는 데이터 묶음 크기</p>
                </div>
                <input className={cx("input")} type="number" value={batchSize} onChange={(e) => setBatchSize(Number(e.target.value))} />
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Epochs</label>
                    <p>데이터 전체를 반복 학습하는 횟수</p>
                </div>
                <input className={cx("input")} type="number" value={epochs} onChange={(e) => setEpochs(Number(e.target.value))} />
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Learning rate</label>
                    <p>모델의 학습 세밀도를 조절하는 값.</p>
                </div>
                <input className={cx("input")} type="number" step="0.0001" value={learningRate} onChange={(e) => setLearningRate(Number(e.target.value))} />
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Tuning type</label>
                    <p>모델을 어떤 방식으로 학습할지 선택하세요.</p>
                </div>
                <select className={cx("select")} value={tuningType} onChange={(e) => setTuningType(e.target.value)}>
                    <option>QLORA</option>
                    <option>LORA</option>
                    <option>FULL</option>
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>N비트 양자화</label>
                    <p>vram 사용 절감에 bit를 선택하세요.</p>
                </div>
                <select className={cx("select")} value={nbits} onChange={(e) => setNbits(e.target.value)}>
                    <option>8</option>
                    <option>4</option>
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>과적합 방지</label>
                    <p>훈련이 3회 이상 나아지지 않으면 멈춤.</p>
                </div>
                <div
                    className={cx("toggle", { on: overfitGuard })}
                    onClick={() => setOverfitGuard(!overfitGuard)}
                >
                    <div className={cx("circle")}></div>
                </div>
            </div>

        </section>
    );
};

export default FinetuningParamsSection;


