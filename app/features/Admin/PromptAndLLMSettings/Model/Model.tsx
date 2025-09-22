import styles from "./Model.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

type Props = {
    model: string;
    setModel: (val: string) => void;
};

const Model = ({ model, setModel }: Props) => {
    return (
        <div>
            <label>모델 선택</label>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
                <option value="">선택하세요</option>
                <option value="gpt-oss-20b">gpt-oss-20b</option>
                <option value="Qwen2.5-7B-Instruct-1M">Qwen2.5-7B-Instruct-1M</option>
            </select>
        </div>
    );
};

export default Model;
