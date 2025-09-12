import { useState } from "react";
import styles from "./SearchInput.module.scss";
import classNames from "classnames/bind";
const cx = classNames.bind(styles);

interface SearchInputProps {
    searchType: "rag" | "file";
    onSearchTypeChange: (type: "rag" | "file") => void;
    onTaskTypeChange?: (taskType: string) => void;
    onExecute?: (question: string) => void;
    onFileSearch?: (searchTerm: string) => void;
    isRagLoading?: boolean;
    isTyping?: boolean;
    onStopSearch?: () => void;
}

const SearchInput = ({ searchType, onSearchTypeChange, onTaskTypeChange, onExecute, onFileSearch, isRagLoading, isTyping, onStopSearch }: SearchInputProps) => {
    const [selectedTaskType, setSelectedTaskType] = useState("doc_gen");
    const [fileSearchTerm, setFileSearchTerm] = useState("");
    const [question, setQuestion] = useState("");

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, action: () => void) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault(); // 줄바꿈 방지 (textarea에서 shift+Enter는 줄바꿈 가능)
            action();
        }
    };
    return (
        <div className={cx("section")}>
            <label htmlFor="search" className={cx("label")}>
                검색
            </label>
            <div className={cx("flex")}>
                <p>검색할 질문을 입력하세요.</p>
                <div className={cx("checkbox_group")}>
                    <label>
                        <input
                            type="checkbox"
                            checked={searchType === "rag"}
                            onChange={() => onSearchTypeChange("rag")}
                            className={cx("customCheckbox")}
                        />
                        RAG 검색
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            checked={searchType === "file"}
                            onChange={() => onSearchTypeChange("file")}
                            className={cx("customCheckbox")}
                        />
                        파일 검색 및 삭제
                    </label>
                </div>
            </div>


            {searchType === "rag" && (
                <select
                    className={cx("dropdown")}
                    value={selectedTaskType}
                    onChange={(e) => {
                        setSelectedTaskType(e.target.value);
                        onTaskTypeChange?.(e.target.value);
                    }}
                >
                    <option value="doc_gen">문서생성</option>
                    <option value="summary">문서요약</option>
                    <option value="qna">QnA</option>
                </select>
            )}


            {searchType === "file" && (
                <div className={cx("fileSearchBox")}>
                    <label htmlFor="fileSearch">문서 검색</label>
                    <input
                        id="fileSearch"
                        type="text"
                        placeholder="검색어 입력"
                        className={cx("fileSearchInput")}
                        value={fileSearchTerm}
                        onChange={(e) => setFileSearchTerm(e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, () => onFileSearch?.(fileSearchTerm))}
                    />
                    <button
                        type="button"
                        className={cx("fileSearchBtn")}
                        onClick={() => onFileSearch?.(fileSearchTerm)}
                    >
                        검색
                    </button>
                </div>
            )}

            <textarea
                id="search"
                placeholder="부정청탁에 대해서 알려줘."
                className={cx("searchInput")}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, () => onExecute?.(question))}
            />

            <div className={cx("buttonBox")}>
                {(isRagLoading || isTyping) ? (
                    <button
                        type="button"
                        className={cx("execBtn", "stopBtn")}
                        onClick={onStopSearch}
                        
                    >
                        중지
                    </button>
                ) : (
                    <button
                        type="button"
                        className={cx("execBtn")}
                        onClick={() => onExecute?.(question)}
                    >
                        실행
                    </button>
                )}
            </div>
        </div>
    );
};

export default SearchInput;