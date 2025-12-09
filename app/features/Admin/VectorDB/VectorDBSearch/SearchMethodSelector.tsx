import styles from "./SearchMethodSelector.module.scss";
import classNames from "classnames/bind";
import useI18n from "~/shared/hooks/useI18n";
const cx = classNames.bind(styles);

interface SearchMethodSelectorProps {
    value: string;
    onChange: (value: string) => void;
}

const SearchMethodSelector = ({ value, onChange }: SearchMethodSelectorProps) => {
    const { tx } = useI18n();
    return (
        <div className={cx("section")}>
            <label htmlFor="search-method" className={cx("label")}>{tx("서칭 방식", "Search method")}</label>
            <select 
                id="search-method" 
                className={cx("select")}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="hybrid">{tx("hybrid 검사", "hybrid")}</option>
                <option value="semantic">{tx("semantic 검사", "semantic")}</option>
                <option value="bm25">{tx("bm25 검사", "bm25")}</option>
            </select>
        </div>
    );
};

export default SearchMethodSelector;
