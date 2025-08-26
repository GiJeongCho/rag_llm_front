import classNames from "classnames/bind";
import styles from "./QAThreadChat.module.scss";
const cx = classNames.bind(styles);

type WorkspaceChatMessage = {
    id?: string | number;
    content?: string;
    role?: "user" | "assistant" | string;
    isUser?: boolean;
    createdAt?: string;
}

type Props = {
  chats: WorkspaceChatMessage[];
  threadTitle: string;
};

const QAThreadChat = ({ chats, threadTitle }: Props) => {
    return (
        <div className={cx("thread_chats")}>
            <div className={cx("header")}>
                <h2 className={cx("title")}>{threadTitle || "Thread Chats"}</h2>
            </div>
            <ul className={cx("list")}>
                {chats.length > 0 ? (
                    chats.map((msg, idx) => {
                        const key = idx;
                        const fromUser = msg.isUser ?? msg.role === "user";
                        return (
                            <li key={key} className={cx("item", fromUser ? "user" : "ai")}>
                                <div className={cx("bubble")}>{msg.content ?? ""}</div>
                                <div className={cx("time")}>
                                    {msg.createdAt
                                        ? new Date(msg.createdAt).toLocaleTimeString()
                                        : ""}
                                </div>
                            </li>
                        );
                    })
                ) : (
                    <div className={cx("empty")}>대화가 없습니다.</div>
                )}
            </ul>
        </div>
    );
};

export default QAThreadChat;

//
// const QAThreadChat = ({ chats, threadTitle }: Props) => {
//   return (
//     <div className={cx("thread_chats")}>
//       <div className={cx("header")}>
//         <h2 className={cx("title")}>{threadTitle || "Thread Chats"}</h2>
//       </div>
//
//       {/*  TODO 2) div말고 ul 혹은 ol엘리먼트를 쓰면 더 직관적이다*/}
//       <div className={cx("list")}>
//         {/*   TODO 이미 Props라는 이름의 타입으로 chats: ChatItem[] 라고 지정을 해둔상황.
//                 Array.isArray(chats)는 쓸 필요가 없다. 지워주세요.
//         */}
//         {Array.isArray(chats) && chats.length > 0 ? (
//           chats.map((msg, idx) => {
//             const key = msg.id ?? idx;
//             const fromUser = msg.isUser ?? msg.role === "user";
//
//             //TODO 1) 이런 리스트 아이템들에 대해 컴포넌트를 분리하면 좋다.
//             return (
//                 //TODO 3) 리스트 아이템들에 대해서는 div말고 li태그를 쓰면 좋다.
//               <div key={key} className={cx("item", fromUser ? "user" : "ai")}>
//                 <div className={cx("bubble")}>{msg.content ?? ""}</div>
//                 <div className={cx("time")}>
//                  //TODO 이런것도 유틸 함수로 분리하면 좋습니다
//                   {msg.createdAt
//                     ? new Date(msg.createdAt).toLocaleTimeString()
//                     : ""}
//                 </div>
//               </div>
//             );
//           })
//          //TODO 나는 삼항연산자를 싫어한다. 전부 함수로 분리하면 좋다
//         ) : (
//           <div className={cx("empty")}>대화가 없습니다.</div>
//         )}
//       </div>
//     </div>
//   );
// };