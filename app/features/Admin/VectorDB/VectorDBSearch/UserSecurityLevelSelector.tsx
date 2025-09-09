import styles from "./UserSecurityLevelSelector.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

const UserSecurityLevelSelector = () => (
    <div className={cx("section")}>
        <label htmlFor="security-level" className={cx("label")}>사용자 보안 레벨</label>
        <input id="security-level" type="number" defaultValue={0} className={cx("input")} />
    </div>
);

export default UserSecurityLevelSelector;
