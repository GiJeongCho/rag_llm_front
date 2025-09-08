import styles from "./FileUploadPreview.module.scss";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import FileUploadButton from "./FileUploadButton";
import Loading from "~/shared/ui/Loading/Loading";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

const FileUploadPreview = ({
  stream,
  fileInputRef,
  upload,
}: {
  stream: any;
  fileInputRef: any;
  upload: any;
}) => {
  const [previewFiles, setPreviewFiles] = useState<
    Array<{ title: string; url?: string }>
  >([]);
  const nameRefs = useRef<Array<HTMLDivElement | null>>([]);
  const textRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const setRef =
    <T extends HTMLElement>(r: React.RefObject<(T | null)[]>, i: number) =>
    (el: T | null) => {
      r.current[i] = el;
    };

  // 업로드 성공 → 미리보기 상태 추가
  useEffect(() => {
    if (!upload.isSuccess || !upload.data) return;
    const d = upload.data as any;
    const docs = Array.isArray(d?.documents) ? d.documents : [];
    if (docs.length === 0) return;
    setPreviewFiles((prev) =>
      prev.concat(
        docs.map((doc: any) => ({
          title: doc?.title || doc?.chunkSource || doc?.name || "문서",
          url: typeof doc?.url === "string" ? doc.url : undefined,
        }))
      )
    );
  }, [upload.isSuccess, upload.data]);

  // 미리보기 렌더 후 → 이동 거리 측정/적용
  useLayoutEffect(() => {
    if (previewFiles.length === 0) return;
    const apply = () => {
      previewFiles.forEach((_, i) => {
        const nameEl = nameRefs.current[i];
        const textEl = textRefs.current[i];
        if (!nameEl || !textEl) return;
        const shift = Math.min(0, nameEl.offsetWidth - textEl.scrollWidth);
        textEl.style.setProperty("--shift", `${shift}px`);
      });
    };
    requestAnimationFrame(apply);
  }, [previewFiles]);
  const removePreview = (idx: number) => {
    setPreviewFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className={cx("upload_container")}>
      <div className={cx("upload_button")}>
        <FileUploadButton
          stream={stream}
          fileInputRef={fileInputRef}
          upload={upload}
        />
      </div>
      <div className={cx("loading_container")}>
        {previewFiles.length > 0 && (
          <ul className={cx("preview_list")}>
            {previewFiles.map((p, idx) => (
              <li key={idx} className={cx("preview_card")}>
                {p.url && (
                  <div className={cx("preview_thumb")}>
                    <img src={p.url} alt="" className={cx("preview_img")} />
                  </div>
                )}
                <div className={cx("preview_info")}>
                  <div
                    className={cx("preview_name")}
                    ref={setRef(nameRefs, idx)}
                  >
                    <span
                      className={cx("preview_name_text")}
                      ref={setRef(textRefs, idx)}
                    >
                      {p.title}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={cx("preview_remove")}
                  onClick={() => removePreview(idx)}
                  aria-label="미리보기 제거"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        {upload.isPending && (
          <Loading size="sm" variant="default" centered={false} message={""} />
        )}
      </div>
    </div>
  );
};

export default FileUploadPreview;
