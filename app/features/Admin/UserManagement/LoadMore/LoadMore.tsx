import styles from "./LoadMore.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

interface LoadMoreProps {
    page: number;
    total: number;
    pageSize: number;
    onLoadMore: () => void;
}

const LoadMore = ({ page, total, pageSize, onLoadMore }: LoadMoreProps) => {
    const totalPages = Math.ceil(total / pageSize);
    const canLoad = page < totalPages;
    return (
        <div className={cx("load_more")}>
            <button className={cx("btn")} onClick={onLoadMore} disabled={!canLoad}>
                더보기 ({page}/{totalPages})
            </button>
        </div>
    );
};

export default LoadMore;


