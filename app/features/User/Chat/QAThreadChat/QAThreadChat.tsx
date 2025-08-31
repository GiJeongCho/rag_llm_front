import classNames from "classnames/bind";
import styles from "./QAThreadChat.module.scss";
import UserInput from "./UserInput/UserInput";
const cx = classNames.bind(styles);

type WorkspaceChatMessage = {
    id?: string | number;
    content?: string;
    role?: "user" | "assistant" | string;
    sentAt?: string;
}

type Props = {
    chats: WorkspaceChatMessage[];
};

const dummyChats = [
    {
        content: "안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요안녕하세요",
        role: "user",
        sentAt: "2025-08-26 10:00:00",
    },
    {
        content: "반갑습니다. 무엇을 도와드릴까요?반갑습니다. ## 무엇을 도와드릴까요?반갑습니다. \n무엇을 도와드릴까요?반갑습니다. 무엇을 도와드릴까요?반갑습니다. 무엇을 도와드릴까요?반갑습니다. 무엇을 도와드릴까요?반갑습니다. 무엇을 도와드릴까요?반갑습니다. 무엇을 도와드릴까요?",
        role: "assistant",
        sentAt: "2025-08-26 10:00:01",
    }
];

const QAThreadChat = ({ chats }: Props) => {
    const displayChats = chats.length > 0 ? chats : dummyChats;

    return (
        <div className={cx("thread_chats")}>
            <ul className={cx("list")}>
                {displayChats.map((msg, idx) => {
                    const isUser = msg.role === "user";
                    const timeDisplay = msg.sentAt && new Date(msg.sentAt).toLocaleTimeString();
                    return (
                        //TODO 1) 이런 리스트 아이템들에 대해 컴포넌트를 분리하면 좋다.
                        <li key={idx} className={cx("item", isUser && "user", !isUser && "assistant")}>
                            {!isUser && <img src="/logo.png" style={{ width: '19px' }} />}
                            <div className={cx("bubble")}>
                                <div className={cx("content")}>
                                    {msg.content ?? ""}
                                </div>
                                <div className={cx("time")}>{timeDisplay}</div>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <UserInput />
        </div>
    );
};

export default QAThreadChat;

