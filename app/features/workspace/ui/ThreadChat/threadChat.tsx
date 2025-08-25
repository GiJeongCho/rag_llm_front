import classNames from "classnames/bind";
import styles from "./threadChat.module.scss";

const cx = classNames.bind(styles);

type ChatItem = {
  id?: string | number;
  content?: string;
  role?: "user" | "assistant" | string;
  isUser?: boolean;
  createdAt?: string;
};

type Props = {
  chats: ChatItem[];
  threadTitle: string;
};

const QAThreadChat = ({ chats, threadTitle }: Props) => {
  return (
    <div className={cx("thread_chats")}>
      <div className={cx("header")}>
        <h2 className={cx("title")}>{threadTitle || "Thread Chats"}</h2>
      </div>

      <div className={cx("list")}>
        {Array.isArray(chats) && chats.length > 0 ? (
          chats.map((msg, idx) => {
            const key = msg.id ?? idx;
            const fromUser = msg.isUser ?? msg.role === "user";
            return (
              <div key={key} className={cx("item", fromUser ? "user" : "ai")}>
                <div className={cx("bubble")}>{msg.content ?? ""}</div>
                <div className={cx("time")}>
                  {msg.createdAt
                    ? new Date(msg.createdAt).toLocaleTimeString()
                    : ""}
                </div>
              </div>
            );
          })
        ) : (
          <div className={cx("empty")}>대화가 없습니다.</div>
        )}
      </div>
    </div>
  );
};

export default QAThreadChat;
