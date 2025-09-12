import { useEffect } from "react";
import classNames from "classnames/bind";
import styles from "./Modal.module.scss";

const cx = classNames.bind(styles);

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  showCloseButton?: boolean;
};

const Modal = ({
  isOpen,
  onClose,
  children,
  title,
  subtitle,
  size = "md",
  showCloseButton = true,
}: ModalProps) => {
  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden"; // 스크롤 방지
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={cx("modal_overlay")} onClick={onClose}>
      <div
        className={cx("modal_content", size)}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || showCloseButton) && (
          <div className={cx("modal_header")}>
            <div className={cx("modal_header_content")}>
              {title && <h2 className={cx("modal_title")}>{title}</h2>}
              {subtitle && <p className={cx("modal_subtitle")}>{subtitle}</p>}
            </div>
            {showCloseButton && (
              <button
                className={cx("modal_close")}
                onClick={onClose}
                aria-label="닫기"
              >
                ✕
              </button>
            )}
          </div>
        )}
        <div className={cx("modal_body")}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
