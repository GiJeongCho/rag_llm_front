import styles from "./SearchMethodSelector.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

const SearchMethodSelector = () => (
    <div className={cx("section")}>
        <label htmlFor="search-method" className={cx("label")}>서칭 방식</label>
        <select id="search-method" className={cx("select")}>
            <option value="">유사도 검사</option>
            <option value="">hybrid 검사</option>
        </select>
    </div>
);

export default SearchMethodSelector;
