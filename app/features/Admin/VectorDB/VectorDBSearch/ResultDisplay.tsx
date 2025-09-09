import styles from "./ResultDisplay.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

interface ResultDisplayProps {
    mode: "rag" | "file";
    documents: string[];
    resultText?: string;
}

const ResultDisplay = ({ mode, documents, resultText }: ResultDisplayProps) => {
    return (
        <div className={cx("result_panel", mode)}>
            <h1 className={cx("title")}>조회 결과</h1>

            <h2 className={cx("subtitle")}>
                {mode === "rag" ? "RAG 서칭 문서" : "파일 목록"}
            </h2>

            <div style={{ marginBottom: '10px', fontSize: '12px', color: '#666' }}>
                문서 개수: {documents.length}
            </div>

            <ul className={cx("documents")}>
                {documents.map((doc, idx) => (
                    <li key={idx}>
                        {doc}
                        <figure>
                            <img src="/cancel.png" alt="삭제" />
                        </figure>
                    </li>
                ))}
            </ul>

            {mode === "rag" && (
                <div className={cx("result_box")}>
                    <h2 className={cx("subtitle")}>조회 내용</h2>
                    <p>{resultText}</p>
                </div>
            )}
        </div>
    );
};

export default ResultDisplay;
