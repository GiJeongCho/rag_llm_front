import styles from "./Toolbar.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

interface ToolbarProps {
    selectedCount: number;
    onSelectAllChange: (checked: boolean) => void;
    allSelected: boolean;
    onAddUser?: () => void;
    onDeleteSelected?: () => void;
    onEditUser?: () => void;
}

const Toolbar = ({ selectedCount, onSelectAllChange, allSelected, onAddUser, onDeleteSelected, onEditUser }: ToolbarProps) => {
    const { tx } = useI18n();
    return (
        <div className={cx("toolbar")}>
            <label className={cx("left")}>
                <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => onSelectAllChange(e.target.checked)}
                    className={cx("customCheckbox")}
                />
                <span className={cx("count")}>
                    {tx(`${selectedCount}개 선택됨`, `${selectedCount} selected`)}
                </span>
            </label>
            <div className={cx("right")}>
                <button className={cx("btn")} onClick={onAddUser}><img src="/plus.svg" alt="plus" className={cx("plusBtn")} /> {tx("사용자 추가", "Add user")}</button>

                <button className={cx("btn")} onClick={onEditUser}> <img src="/edit.svg" alt="edit" />{tx("사용자 변경", "Edit user")}</button>

                <button className={cx("btn", "danger")} onClick={onDeleteSelected}><img src="/trash.svg" alt="trash" className={cx("trashBtn")} />{tx("삭제", "Delete")}</button>
            </div>
        </div>
    );
};

export default Toolbar;


