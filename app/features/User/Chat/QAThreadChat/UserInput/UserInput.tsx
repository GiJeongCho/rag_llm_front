import { useState, useRef } from "react";
import styles from "./UserInput.module.scss";
import { Textarea } from "@headlessui/react";
import classNames from "classnames/bind";
import Dropdown from "../../../../../shared/ui/Dropdown/Dropdown";
import useStreamChatStream from "../../hooks/useStreamChatStream";
import useFileUploadMutation from "../../hooks/useFileUploadMutation";
import FileUpload from "./UploadTempFiles/FileUpload";
import type { StreamChatRequestType } from "~/api/api";

const cx = classNames.bind(styles);

// TODO : getModel API 연동
const MODEL_OPTIONS = ["Qwen 2.5 VL", "GPT-4o", "Claude 3.7"];
const MAX_TEXTAREA_HEIGHT = 112; // 최대 높이 설정

const UserInput = ({
  slug,
  threadSlug,
  onStart,
  onSend,
  onChunk,
  onDone,
  onError,
}: {
  slug: string;
  threadSlug: string;
  onStart?: () => void;
  onSend?: (msg: string) => void;
  onChunk?: (t: string) => void;
  onDone?: () => void;
  onError?: (e: unknown) => void;
}) => {
  const [model, setModel] = useState<string>(MODEL_OPTIONS[0]);
  const [message, setMessage] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [partial, setPartial] = useState<string>("");
  const ctrlRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const upload = useFileUploadMutation({ defaultWorkspaces: null });
  const [uploadedNames, setUploadedNames] = useState<string[]>([]);
  const [fileUploadKey, setFileUploadKey] = useState<number>(0);
  const removeUploadedNames = () => setUploadedNames([]);

  // 스트리밍 채팅 훅 사용
  const stream = useStreamChatStream({
    slug,
    threadSlug,
    category: "qa",
    onController: (c) => {
      ctrlRef.current = c;
    },
    onChunk: (t) => {
      setPartial((p) => p + t);
      onChunk && onChunk(t);
    },
    onDone: () => {
      setPartial("");
      onDone && onDone();
    },
    onError: (e) => {
      setPartial("");
      onError && onError(e);
    },
  });

  // 파일 업로드 훅

  // 전송 버튼 클릭 시 스트리밍 시작
  const handleSend = async (msg: string) => {
    if (!msg) return;
    onStart?.();
    onSend?.(msg);
    console.log("--- msg", msg);

    try {
      const payload: StreamChatRequestType = { message: msg };
      if (uploadedNames.length > 0) {
        payload.attachments = uploadedNames.map((n) => ({
          name: n,
          mime: "application/pdf",
          contentString: n,
        }));
      }
      console.log("--- payload", payload);
      await stream.mutateAsync(payload);
    } catch (e) {
      // 에러 처리
    } finally {
      removeUploadedNames();
      setFileUploadKey((k) => k + 1);
      setMessage("");
    }
  };

  // 중지 버튼 클릭 시 스트리밍 중지
  const handleStop = () => {
    ctrlRef.current?.abort();
  };

  // 텍스트 자동 크기 조절
  const handleAutoResize = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    const newHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
    el.style.height = `${newHeight}px`;
    el.style.overflowY =
      el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  };

  // 텍스트 입력 시 자동 크기 조절
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    handleAutoResize(e.currentTarget);
  };

  // 엔터키 입력 시 전송
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (message.trim() && !stream.isPending) handleSend(message);
    }
  };

  // TODO : 드롭다운 메뉴  / 모델 선택 API 연동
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
    <>
      <div
        className={cx("user_input")}
        aria-busy={stream.isPending || upload.isPending}
      >
        <div className={cx("header")}>
          <Dropdown
            trigger={
              <button
                type="button"
                className={cx("model_button")}
                disabled={stream.isPending}
              >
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
              disabled={stream.isPending}
            />
            <FileUpload
              key={fileUploadKey}
              stream={stream}
              fileInputRef={fileInputRef}
              upload={upload}
              onNamesChange={setUploadedNames}
            />
          </div>
          {!stream.isPending ? (
            <button
              type="button"
              aria-label="전송"
              className={cx("icon_button", "send")}
              onClick={() => handleSend(message)}
              disabled={!message.trim()}
            >
              <span className={cx("icon", "send_icon")} />
            </button>
          ) : (
            <button
              type="button"
              aria-label="중지"
              className={cx("icon_button", "send")}
              onClick={handleStop}
            >
              <span className={cx("icon", "send_stop")} />
            </button>
          )}
        </div>
      </div>
      <div className={cx("divider")}></div>
    </>
  );
};

export default UserInput;
