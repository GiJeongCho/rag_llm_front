import classNames from "classnames/bind";
import styles from "./LLMdetailSettings.module.scss";
import Settings from "./Settings/Settings";

const cx = classNames.bind(styles);

const LLMdetailSettings = () => {
    return (
        <div className={cx("container")}>
            <h1 className={cx("title")}>LLM 모델별 세부 설정</h1>
            <Settings/>
        </div>
    )
}
export default LLMdetailSettings; 