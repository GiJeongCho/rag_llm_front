import styles from "./TopKSelector.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

interface TopKSelectorProps {
    value: number;
    onChange: (value: number) => void;
}

const TopKSelector = ({ value, onChange }: TopKSelectorProps) => (
    <div className={cx("section")}>
        <label htmlFor="topk" className={cx("label")}>Top K</label>
        <input 
            id="topk" 
            type="number" 
            min={1}   
            max={10}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className={cx("input")} 
        />
    </div>
);

export default TopKSelector;
