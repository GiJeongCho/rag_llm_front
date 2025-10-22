import styles from "./SearchForm.module.scss";
import classNames from "classnames/bind";
import { useCallback, useMemo, useState } from "react";

const cx = classNames.bind(styles);

export interface SearchFormValues {
    department: string;
    position: string;
    q: string;
}

interface SearchFormProps {
    initial?: Partial<SearchFormValues>;
    onSubmit: (values: SearchFormValues) => void;
}

const SearchForm = ({ initial, onSubmit }: SearchFormProps) => {
    const [department, setDepartment] = useState<string>(initial?.department ?? "");
    const [position, setPosition] = useState<string>(initial?.position ?? "");
    const [q, setQ] = useState<string>(initial?.q ?? "");

    const disabled = useMemo(() => false, []);

    const handleSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            onSubmit({ department, position, q });
        },
        [department, position, q, onSubmit],
    );

    return (
        <form className={cx("search_form")} onSubmit={handleSubmit}>
            <h2 className={cx("userSearchTitle")}>사용자 검색</h2>
            <fieldset className={cx("fields")}>
                <div className={cx("field")}> 
                    <label  className={cx("label")}>부서 검색</label>
                    <input
                        className={cx("input")}
                        type="text"
                        placeholder="부서를 입력하세요."
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                    />
                </div>
                <div className={cx("field")}>
                    <label className={cx("label")}>직급 검색</label>
                    <input
                        className={cx("input")}
                        type="text"
                        placeholder="직급을 입력하세요."
                        value={position}
                        onChange={(e) => setPosition(e.target.value)}
                    />
                </div>
                <div className={cx("field", "grow")}> 
                    <label className={cx("label")}>아이디 검색</label>
                    <input
                        className={cx("input")}
                        type="text"
                        placeholder="아이디 또는 이름을 검색 하세요."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                </div>
                <div className={cx("actions")}>
                    <button className={cx("button")} type="submit" disabled={disabled}>검색</button>
                </div>
            </fieldset>
        </form>
    );
};

export default SearchForm;


