import styles from "./UserManagement.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

const UserManagement = () => {
    return <div className={cx("user_management")}>UserManagement</div>;
};

export default UserManagement;