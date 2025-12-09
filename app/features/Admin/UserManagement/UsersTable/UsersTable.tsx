import styles from "./UsersTable.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";
import type { UserOutType } from "~/api/api";

const cx = classNames.bind(styles);

export interface UsersTableProps {
    items: UserOutType[];
    selectedIds: Set<number>;
    onToggleSelect: (id: number, checked: boolean) => void;
}

const UsersTable = ({ items, selectedIds, onToggleSelect }: UsersTableProps) => {
    const { tx } = useI18n();
    return (
        <div className={cx("table_wrap")}>
            <table className={cx("table")}>
                <thead>
                    <tr>
                        <th />
                        <th>ID</th>
                        <th>{tx('이름', 'Name')}</th>
                        <th>{tx('부서', 'Department')}</th>
                        <th>{tx('직급', 'Position')}</th>
                        <th>{tx('권한', 'Role')}</th>
                        <th>{tx('생성일자', 'Created')}</th>
                        <th>{tx('보안등급', 'Security')}</th>
                        <th>{tx('퇴사일', 'Retired')}</th>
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


