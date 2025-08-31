import { useState, useRef } from "react";
import styles from "./UserInput.module.scss";
import { Textarea } from "@headlessui/react";
import classNames from "classnames/bind";
import Dropdown from "../../../../../shared/ui/Dropdown/Dropdown";

const cx = classNames.bind(styles);

const MODEL_OPTIONS = ["Qwen 2.5 VL", "GPT-4o", "Claude 3.7"];

const UserInput = () => {
  const [model, setModel] = useState<string>(MODEL_OPTIONS[0]);
  const [message, setMessage] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleAutoResize = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    handleAutoResize(e.currentTarget);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const isEnter = e.key === "Enter";
    const hasShift = e.shiftKey;
    if (isEnter && !hasShift) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    // TODO: 추후 뮤테이션 연동
    setMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.focus();
    }
  };

  const modelMenu = (
    <div>
      {MODEL_OPTIONS.map((opt) => (
        <button
          key={opt}
          className="dropdown_item"
          onClick={() => setModel(opt)}
          type="button"
        >
          <span className="dropdown_item_icon">✓</span>
          {opt}
        </button>
      ))}
    </div>
  );

  return (
    <div className={cx("user_input")}>
      <div className={cx("header")}>
        <Dropdown
          trigger={
            <button type="button" className={cx("model_button")}>
              {model}
              <span className={cx("caret")}>▾</span>
            </button>
          }
          position="bottom-left"
        >
          {modelMenu}
        </Dropdown>
      </div>

      <div className={cx("input_box")}>
        <div className={cx("input_wrap")}>
          <Textarea
            ref={textareaRef}
            name="message"
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Send a message"
            rows={1}
            className={cx("textarea")}
          />
          <button
            type="button"
            aria-label="파일 첨부"
            className={cx("icon_button", "attach")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M16.5 6.5v9a4.5 4.5 0 1 1-9 0V6a3 3 0 1 1 6 0v9a1.5 1.5 0 1 1-3 0V7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <button
          type="button"
          aria-label="전송"
          className={cx("icon_button", "send")}
          onClick={handleSend}
          disabled={!message.trim()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 12l16-8-5 8 5 8-16-8z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default UserInput;
