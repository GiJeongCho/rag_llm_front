import classNames from "classnames/bind";
import styles from "./UploadList.module.scss";

const cx = classNames.bind(styles);

export type UploadItem = {
  id: string;
  file: File;
  name: string;
  status: "ready" | "uploading" | "success" | "error";
  errorMessage?: string;
};

export type ServerDocument = {
  id?: string;
  title: string;
};

type Props = {
  items: UploadItem[];
  onRemove: (id: string) => void;
  disabled?: boolean;
  className?: string;
};

export const UploadList = ({ items, onRemove, disabled, className }: Props) => {
  if (items.length === 0) return null;

  return (
    <ul className={cx("file_list", className)}>
      {items.map((item) => {
       {item.status === 'error' && item.errorMessage && (
        <div className={cx('error_message')}>
            {item.errorMessage}
        </div>
    )}
        const flags = {
          dot_uploading: item.status === "uploading",
          dot_success: item.status === "success",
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
              disabled={disabled}
            >
              ✕
            </button>
          </li>
        );
      })}
    </ul>
  );
};

/* 예시
<UploadList items={items} onRemove={removeItem} disabled={isUploading} />
*/
