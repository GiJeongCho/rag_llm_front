import styles from "./Toolbar.module.scss";
import classNames from "classnames/bind";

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
    return (
        <div className={cx("toolbar")}>
            <label className={cx("left")}>
                <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => onSelectAllChange(e.target.checked)}
                    className={cx("customCheckbox")}
                />
                <span className={cx("count")}>{selectedCount}개 선택됨</span>
            </label>
            <div className={cx("right")}>
                <button className={cx("btn")} onClick={onAddUser}><img src="/plus.svg" alt="plus" className={cx("plusBtn")} /> 사용자 추가</button>

                <button className={cx("btn")} onClick={onEditUser}> <img src="/edit.svg" alt="edit" />사용자 변경</button>

                <button className={cx("btn", "danger")} onClick={onDeleteSelected}><img src="/trash.svg" alt="trash" className={cx("trashBtn")} />삭제</button>
            </div>
        </div>
    );
};

export default Toolbar;


