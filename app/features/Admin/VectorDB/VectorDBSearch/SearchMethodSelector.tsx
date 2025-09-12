import styles from "./SearchMethodSelector.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

interface SearchMethodSelectorProps {
    value: string;
    onChange: (value: string) => void;
}

const SearchMethodSelector = ({ value, onChange }: SearchMethodSelectorProps) => (
    <div className={cx("section")}>
        <label htmlFor="search-method" className={cx("label")}>서칭 방식</label>
        <select 
            id="search-method" 
            className={cx("select")}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        >
            <option value="hybrid">hybrid 검사</option>
            <option value="semantic">semantic 검사</option>
            <option value="bm25">bm25 검사</option>
        </select>
    </div>
);

export default SearchMethodSelector;
