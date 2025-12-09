import styles from "./Model.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type Props = {
    model: string;
    setModel: (val: string) => void;
};

const Model = ({ model, setModel }: Props) => {
    const { tx } = useI18n();
    return (
        <div>
            <label>{tx("모델 선택", "Select model")}</label>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
                <option value="">{tx("선택하세요", "Select")}</option>
                <option value="gpt-oss-20b">gpt-oss-20b</option>
                <option value="Qwen2.5-7B-Instruct-1M">Qwen2.5-7B-Instruct-1M</option>
            </select>
        </div>
    );
};

export default Model;
