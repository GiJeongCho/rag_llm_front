import styles from "./ResultDisplay.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

interface VectorFileType {
    fileName: string;
    taskType: "doc_gen" | "summary" | "qna";
}

interface ResultDisplayProps {
    mode: "rag" | "file";
    documents: VectorFileType[];
    resultText?: string;
    isRagLoading?: boolean;
    ragError?: string | null;
    isTyping?: boolean;
    enableTypingEffect?: boolean;
    onToggleTypingEffect?: () => void;
    onDeleteFile?: (file: VectorFileType) => void;
    question?: string;
    isQuestionTyping?: boolean;
    deletingKey?: string | null;
    isSearchCancelled?: boolean;
    onStopSearch?: () => void;
}

const ResultDisplay = ({
    mode,
    documents,
    resultText,
    isRagLoading,
    ragError,
    isTyping,
    enableTypingEffect,
    onToggleTypingEffect,
    onDeleteFile,
    question,
    isQuestionTyping,
    deletingKey,
    isSearchCancelled,
    onStopSearch,
}: ResultDisplayProps) => {
    return (
        <div className={cx("result_panel", mode)}>
            <h1 className={cx("title")}>조회 결과</h1>

            <h2 className={cx("subtitle")}>{mode === "rag" ? "RAG 서칭 문서" : "파일 목록"}</h2>

            <div style={{ marginBottom: 10, fontSize: 12, color: "#666" }}>문서 개수: {documents.length}</div>

            <ul className={cx("documents")}>
                {documents.map((doc, idx) => {
                    const docKey = `${doc.fileName}__${doc.taskType}`;
                    const isDeleting = deletingKey === docKey;
                    return (
                        <li key={`${doc.fileName}-${doc.taskType}-${idx}`} className={cx({ deleting: isDeleting })}>
                            {doc.fileName} [{doc.taskType}]
                            {isDeleting && <span className={cx("deleting_indicator")}>삭제 중...</span>}
                            {!isDeleting && (
                                <figure onClick={() => onDeleteFile?.(doc)}>
                                    <img src="/cancel.png" alt="삭제" />
                                </figure>
                            )}
                        </li>
                    );
                })}
            </ul>

            {mode === "rag" && (
                <div className={cx("result_box")}>
                    <h2 className={cx("subtitle")} style={{ margin: 0, lineHeight: 1 }}>
                        조회 내용
                    </h2>
                    {question && (
                        <figcaption className={cx("user_question")}>
                            <strong>사용자 질문:</strong> {question}
                            {isQuestionTyping && <span style={{animation: "blink 1s infinite"}}>|</span>}
                        </figcaption>
                    )}
                    {isRagLoading ? (
                        <div style={{ textAlign: "left", padding: 0, marginTop:10 }}>
                            <div>RAG 검색 중입니다 잠시 기다려주세요.</div>
                        </div>
                    ) : ragError ? (
                        <div style={{ color: "red", padding: 10 }}>
                            <strong>에러:</strong> {ragError}
                        </div>
                    ) : resultText ? (
                        <div  className={cx("result_text")}
                            style={{
                                whiteSpace: "pre-wrap",
                                lineHeight: 1.6,
                                fontSize: 14,
                                fontFamily: "inherit",
                            }}
                            dangerouslySetInnerHTML={{
                                __html:
                                    resultText
                                        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                                        .replace(/\*(.*?)\*/g, "<em>$1</em>")
                                        .replace(/\n\n/g, "<br><br>")
                                        .replace(/\n/g, "<br>") + (isTyping ? '<span style="animation: blink 1s infinite;">|</span>' : ""),
                            }}
                        />
                    ) : (
                        <p>질문을 입력하고 실행 버튼을 눌러주세요.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default ResultDisplay;
