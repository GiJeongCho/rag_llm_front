import styles from "./UserSecurityLevelSelector.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";
const cx = classNames.bind(styles);

interface UserSecurityLevelSelectorProps {
    value: number;
    onChange: (value: number) => void;
}

const UserSecurityLevelSelector = ({ value, onChange }: UserSecurityLevelSelectorProps) => {
    const { tx } = useI18n();
    return (
        <div className={cx("section")}>
            <label htmlFor="security-level" className={cx("label")}>{tx("사용자 보안 레벨", "User security level")}</label>
            <input 
                id="security-level" 
                type="number" 
                min={1}   
                max={3}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className={cx("input")} 
            />
        </div>
    );
};

export default UserSecurityLevelSelector;
