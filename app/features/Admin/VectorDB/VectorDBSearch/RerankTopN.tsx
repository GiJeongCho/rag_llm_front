import styles from "./RerankTopN.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";
const cx = classNames.bind(styles);


interface RerankTopNSelectorProps {
    value: number;
    onChange: (value: number) => void;
}

const RerankTopN = ({ value, onChange }: RerankTopNSelectorProps) => {
    const { tx } = useI18n();
    return(
        <div className={cx("section")}>
            <label htmlFor="topk" className={cx("label")}>rerankTopN</label>
            <p>{tx("재정렬(랭킹)해서 골라낼 문서 수", "Number of documents after re-ranking")}</p>
            <input
            id="rerankTopN"
            type="number"
            min={1}
            max={10}
            value={value}
            onChange={e => onChange(Number(e.target.value))}
            className={cx('input')}
            />
        
        </div>
    )
}

export default RerankTopN;