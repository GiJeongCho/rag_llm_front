import styles from "./Model.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";
import { useEmbeddingModelsQuery } from "../hooks/useEmbeddingModelsQuery";

const cx = classNames.bind(styles);

type Props = {
    category: string;
    model: string;
    setModel: (val: string) => void;
};

const Model = ({ category, model, setModel }: Props) => {
    const { tx } = useI18n();
    const { data: models, isLoading, isError } = useEmbeddingModelsQuery(category);

    return (
        <div>
            <label>{tx("모델 선택", "Select model")}</label>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
                <option value="">{tx("선택하세요", "Select")}</option>
                {isLoading && <option value="" disabled>{tx("로딩 중...", "Loading...")}</option>}
                {isError && <option value="" disabled>{tx("목록을 불러오지 못했습니다", "Failed to load")}</option>}
                {Array.isArray(models) &&
                    models.map((m) => {
                        const key = String(m);
                        return (
                            <option key={key} value={key}>
                                {key}
                            </option>
                        );
                    })}
            </select>
        </div>
    );
};

export default Model;
