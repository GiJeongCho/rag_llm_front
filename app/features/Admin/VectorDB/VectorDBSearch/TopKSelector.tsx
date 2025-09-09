import styles from "./TopKSelector.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

const TopKSelector = () => (
    <div className={cx("section")}>
        <label htmlFor="topk" className={cx("label")}>Top K</label>
        <input id="topk" type="number" defaultValue={0} className={cx("input")} />
    </div>
);

export default TopKSelector;
