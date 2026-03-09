import classNames from "classnames/bind";
import styles from "./FinetuningParamsSection.module.scss";
import React, { useState } from "react";
import useI18n from "~/shared/hooks/useI18n";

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
    const { tx } = useI18n();
    const [batchSize, setBatchSize] = useState(4);
    const [epochs, setEpochs] = useState(3);
    const [learningRate, setLearningRate] = useState(0.0002);
    const [batchSizeInput, setBatchSizeInput] = useState<string>(String(4));
    const [epochsInput, setEpochsInput] = useState<string>(String(3));
    const [learningRateInput, setLearningRateInput] = useState<string>(String(0.0002));
    const [gradientAccumulationStepsInput, setGradientAccumulationStepsInput] = useState<string>(String(8));
    const [batchError, setBatchError] = useState<string | null>(null);
    const [epochsError, setEpochsError] = useState<string | null>(null);
    const [lrError, setLrError] = useState<string | null>(null);
    const [gradientAccumulationStepsError, setGradientAccumulationStepsError] = useState<string | null>(null);
    const [tuningType, setTuningType] = useState("QLORA");
    const [nbits, setNbits] = useState("8");
    const [overfitGuard, setOverfitGuard] = useState(true);

    const onChangeRef = React.useRef(onChange);
    onChangeRef.current = onChange;

    const emitChange = (overrides: Partial<{
        batchSize: number; epochs: number; learningRate: number;
        tuningType: string; nbits: string; overfitGuard: boolean;
    }> = {}) => {
        const bs = overrides.batchSize ?? batchSize;
        const ep = overrides.epochs ?? epochs;
        const lr = overrides.learningRate ?? learningRate;
        const tt = overrides.tuningType ?? tuningType;
        const nb = overrides.nbits ?? nbits;
        const og = overrides.overfitGuard ?? overfitGuard;
        const quantizationBits = tt === "QLORA" ? Number(nb) : null;
        onChangeRef.current?.({ batchSize: bs, epochs: ep, learningRate: lr, tuningType: tt, quantizationBits, overfittingPrevention: og });
    };

    return (
        <section className={cx("section")} aria-labelledby="finetune-params-title">
            <h2 id="finetune-params-title" className={cx("title")}>
                {tx("파인튜닝 파라미터", "Fine-tuning parameters")}
            </h2>

            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Batch size</label>
                    <p>{tx("한 번에 학습에 넣는 데이터 묶음 크기", "Number of samples per batch")}</p>
                </div>
                <input
                    className={cx("input")}
                    type="text"
                    value={batchSizeInput}
                    onChange={(e) => {
                        const raw = e.target.value;
                        const onlyDigits = raw.replace(/[^0-9]/g, "");
                        setBatchSizeInput(onlyDigits);
                        if (onlyDigits.length === 0) { setBatchError(null); return; }
                        const n = Number(onlyDigits);
                        setBatchSize(n);
                        emitChange({ batchSize: n });
                        if (Number.isNaN(n) || n < 4 || n > 5000) {
                            setBatchError(tx("배치 사이즈를 올리면 사용할 메모리 양은 늘어나지만 데이터가 모델에 한번에 학습되는 양이 늘어서 성능이 향상됩니다.", "Larger batch sizes consume more memory but can improve performance."));
                        } else {
                            setBatchError(null);
                        }
                    }}
                    placeholder="4 ~ 5000"
                />
                {batchError && <small style={{ color: "#e21c1c", fontSize: 12 }}>{batchError}</small>}
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Epochs</label>
                    <p>{tx("데이터 전체를 반복 학습하는 횟수", "Number of passes over the full dataset")}</p>
                </div>
                <input
                    className={cx("input")}
                    type="text"
                    value={epochsInput}
                    onChange={(e) => {
                        const raw = e.target.value;
                        const onlyDigits = raw.replace(/[^0-9]/g, "");
                        setEpochsInput(onlyDigits);
                        if (onlyDigits.length === 0) { setEpochsError(null); return; }
                        const n = Number(onlyDigits);
                        setEpochs(n);
                        emitChange({ epochs: n });
                        if (Number.isNaN(n) || n < 1 || n > 1000) {
                            setEpochsError(tx("학습횟수입니다. 학습횟수가 많으면 학습시간이 늘어납니다. (얼리스타핑 키고 에포크 많이 줘도 됩니다. 아니라면 3정도를 추천합니다.", "Higher epochs increase training time; 3 is a good default."));
                        } else {
                            setEpochsError(null);
                        }
                    }}
                    placeholder="1 ~ 1000"
                />
                {epochsError && <small style={{ color: "#e21c1c", fontSize: 12 }}>{epochsError}</small>}
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Learning rate</label>
                    <p>{tx("모델의 학습 세밀도를 조절하는 값.", "Controls the step size at each update.")}</p>
                </div>
                <input
                    className={cx("input")}
                    type="text"
                    value={learningRateInput}
                    onChange={(e) => {
                        const raw = e.target.value;
                        // 숫자와 점만 허용, 점은 하나만
                        let filtered = raw.replace(/[^0-9.]/g, "");
                        const firstDot = filtered.indexOf(".");
                        if (firstDot !== -1) {
                            filtered = filtered.slice(0, firstDot + 1) + filtered.slice(firstDot + 1).replace(/\./g, "");
                        }
                        setLearningRateInput(filtered);
                        if (!filtered || filtered === ".") { setLrError(null); return; }
                        const n = Number(filtered);
                        if (Number.isNaN(n)) { setLrError(tx("너무 크면 제대로 된 학습을 하지 못합니다. 너무 작으면 최적점을 찾아가는데 속도가 느립니다. (0.0002~0.00001 사이 추천)", "Too high hinders learning; too low slows convergence. (Recommend 0.0002~0.00001)")); return; }
                        setLearningRate(n);
                        emitChange({ learningRate: n });
                        if (n > 0.01 || n < 0.00000001) {
                            setLrError(tx("너무 크면 제대로 된 학습을 하지 못합니다. 너무 작으면 최적점을 찾아가는데 속도가 느립니다. (0.0002~0.00001 사이 추천)", "Too high hinders learning; too low slows convergence. (Recommend 0.0002~0.00001)"));
                        } else {
                            setLrError(null);
                        }
                    }}
                    placeholder="0.01 ~ 0.00000001 (기본 0.0002)"
                />
                {lrError && <small style={{ color: "#e21c1c", fontSize: 12 }}>{lrError}</small>}
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>Tuning type</label>
                    <p>{tx("모델을 어떤 방식으로 학습할지 선택하세요.", "Choose how to fine-tune the model.")}</p>
                </div>
                <select className={cx("select")} value={tuningType} onChange={(e) => { setTuningType(e.target.value); emitChange({ tuningType: e.target.value }); }}>
                    <option>QLORA</option>
                    <option>LORA</option>
                    <option>FULL</option>
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>{tx("N비트 양자화", "N-bit quantization")}</label>
                    <p>{tx("vram 사용 절감에 bit를 선택하세요.", "Select bits to reduce VRAM usage.")}</p>
                </div>
                <select className={cx("select")} value={nbits} onChange={(e) => { setNbits(e.target.value); emitChange({ nbits: e.target.value }); }}>
                    <option>8</option>
                    <option>4</option>
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>gradientAccumulationSteps</label>
                    <p>{tx("미니배치 N번 누적 후 1회 업데이트. 값이 커질수록 VRAM은 줄지만 업데이트가 드물어져 성능이 낮아질 수 있습니다.", "Accumulate gradients N times before one update; larger values lower VRAM but may hurt performance.")}</p>
                </div>
                <input
                    className={cx("input")}
                    type="text"
                    value={gradientAccumulationStepsInput}
                    onChange={(e) => {
                        const raw = e.target.value;
                        const onlyDigits = raw.replace(/[^0-9]/g, "");
                        setGradientAccumulationStepsInput(onlyDigits);
                        if (onlyDigits.length === 0) { setGradientAccumulationStepsError(null); return; }
                        const n = Number(onlyDigits);
                        setGradientAccumulationStepsError(String(n));
                        if (Number.isNaN(n) || n < 1 || n > 32) {
                            setGradientAccumulationStepsError(tx("여러 마이크로배치의 기울기를 모아 한 번에 업데이트하는 누적 횟수입니다. 값을 키우면 작은 마이크로배치를 써 피크 VRAM을 낮출 수 있으나 업데이트 빈도가 줄어 수렴이 느려지거나 성능이 저하될 수 있습니다. ", "Accumulate multiple micro-batches to reduce peak VRAM; too high may slow convergence."));
                        } else {
                            setGradientAccumulationStepsError(null);
                        }
                    }}
                    placeholder="1 ~ 32"
                />
                {gradientAccumulationStepsError && <small style={{ color: "#e21c1c", fontSize: 12 }}>{gradientAccumulationStepsError}</small>}
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>{tx("과적합 방지", "Early stopping")}</label>
                    <p>{tx("훈련이 3회 이상 나아지지 않으면 멈춤.", "Stop if no improvement for 3 checks.")}</p>
                </div>
                <div
                    className={cx("toggle", { on: overfitGuard })}
                    onClick={() => { const next = !overfitGuard; setOverfitGuard(next); emitChange({ overfitGuard: next }); }}
                >
                    <div className={cx("circle")}></div>
                </div>
            </div>

        </section>
    );
};

export default React.memo(FinetuningParamsSection);


