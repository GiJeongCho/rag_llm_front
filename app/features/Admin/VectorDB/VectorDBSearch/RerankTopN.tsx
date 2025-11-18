import styles from "./RerankTopN.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);


interface RerankTopNSelectorProps {
    value: number;
    onChange: (value: number) => void;
}

const RerankTopN = ({ value, onChange }: RerankTopNSelectorProps) => {
    return(
        <div className={cx("section")}>
            <label htmlFor="topk" className={cx("label")}>rerankTopN</label>
            <p>재정렬(랭킹)해서 골라낼 문서 수</p>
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