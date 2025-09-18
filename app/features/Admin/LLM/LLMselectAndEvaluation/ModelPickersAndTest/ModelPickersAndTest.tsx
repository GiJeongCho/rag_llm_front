import classNames from "classnames/bind";
import styles from "./ModelPickersAndTest.module.scss";

const cx = classNames.bind(styles);

type Props = {
    modelOptions: string[];
    onRunTest?: (models: { m1?: string; m2?: string; m3?: string }) => void;
};

const ModelPickersAndTest = ({ modelOptions, onRunTest }: Props) => {
    const handleClick = () => {
        if (!onRunTest) return;
        const [a, b, c] = modelOptions;
        onRunTest({ m1: a, m2: b, m3: c });
    };

    return (
        <section className={cx("section")} aria-labelledby="model-pickers-title">
            <h2 id="model-pickers-title" className={cx("section_title")}>모델 선택</h2>
            <div className={cx("flex")}>
                <div className={cx("field")}>
                    <label className={cx("label")}>모델1</label>
                    <select className={cx("select")}>
                        {modelOptions.map((m) => (
                            <option key={`m1-${m}`} value={m}>{m}</option>
                        ))}
                        {modelOptions.length === 0 && <option value="" disabled>모델 없음</option>}
                    </select>
                </div>
                <div className={cx("field")}>
                    <label className={cx("label")}>모델2</label>
                    <select className={cx("select")}>
                        {modelOptions.map((m) => (
                            <option key={`m2-${m}`} value={m}>{m}</option>
                        ))}
                        {modelOptions.length === 0 && <option value="" disabled>모델 없음</option>}
                    </select>
                </div>
                <div className={cx("field")}>
                    <label className={cx("label")}>모델3</label>
                    <select className={cx("select")}>
                        {modelOptions.map((m) => (
                            <option key={`m3-${m}`} value={m}>{m}</option>
                        ))}
                        {modelOptions.length === 0 && <option value="" disabled>모델 없음</option>}
                    </select>
                </div>

            </div>
            <div className={cx("actions")}>
                <button type="button" className={cx("run_btn")} onClick={handleClick}>성능 테스트</button>
            </div>
        </section>
    );
};

export default ModelPickersAndTest;


