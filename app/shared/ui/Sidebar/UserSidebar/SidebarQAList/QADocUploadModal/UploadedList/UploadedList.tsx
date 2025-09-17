import classNames from "classnames/bind";
import styles from "./UploadedList.module.scss";
import type { UploadItem } from "../types";

const cx = classNames.bind(styles);

type Props = {
  items: UploadItem[];
  onRemove: (id: string) => void;
};

export const UploadList = ({ items, onRemove }: Props) => {
  if (items.length === 0) return null;

  return (
    <ul className={cx("file_list")}>
      {items.map((item) => {
        const flags = {
          dot_uploading: item.status === "uploading",
          dot_error: item.status === "error",
        };
        return (
          <li key={item.id} className={cx("file_row")}>
            <span className={cx("file_name")}>{item.name}</span>
            <span aria-hidden className={cx("file_status", flags)} />
            <button
              type="button"
              className={cx("file_remove")}
              onClick={() => onRemove(item.id)}
              aria-label="로컬 업로드 항목 제거"
            >
              ✕
            </button>
          </li>
        );
      })}
    </ul>
  );
};
