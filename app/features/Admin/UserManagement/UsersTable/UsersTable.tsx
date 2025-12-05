import styles from "./UsersTable.module.scss";
import classNames from "classnames/bind";
import type { UserOutType } from "~/api/api";

const cx = classNames.bind(styles);

export interface UsersTableProps {
    items: UserOutType[];
    selectedIds: Set<number>;
    onToggleSelect: (id: number, checked: boolean) => void;
}

const UsersTable = ({ items, selectedIds, onToggleSelect }: UsersTableProps) => {
    return (
        <div className={cx("table_wrap")}>
            <table className={cx("table")}>
                <thead>
                    <tr>
                        <th />
                        <th>ID</th>
                        <th>이름</th>
                        <th>부서</th>
                        <th>직급</th>
                        <th>권한</th>
                        <th>생성일자</th>
                        <th>보안등급</th>
                        <th>퇴사일</th>
                        {/* <th /> */}
                    </tr>
                </thead>
                <tbody>
                    {items.map((u) => {
                        const isChecked = selectedIds.has(u.id);
                        let roleLabel = "사용자";
                        if (u.role === "admin") {
                            roleLabel = "관리자";
                        }
                        return (
                            <tr
                                key={u.id}
                                className={cx("row", { selected: isChecked })}
                                onClick={() => onToggleSelect(u.id, !isChecked)}
                            >
                                <td>
                                    <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onClick={(e) => e.stopPropagation()}
                                        onChange={(e) => onToggleSelect(u.id, e.target.checked)}
                                        className={cx("customCheckbox")}
                                    />
                                </td>
                                <td>{u.username}</td>
                                <td>{u.name}</td>
                                <td>{u.department}</td>
                                <td>{u.position}</td>
                                <td>{roleLabel}</td>
                                <td>{u.created_at.split("T")[0]}</td>
                                <td>{u.security_level}</td>
                                <td>{u.expires_at ? u.expires_at.split("T")[0] : ""}</td>
                                {/* <td className={cx("circle")}>
                                    <img src="/circle.svg" alt=""/>
                                </td> */}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default UsersTable;


