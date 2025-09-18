import styles from "./SystemPromptSettings.module.scss";
import classNames from "classnames/bind";
import { useEffect, useState } from "react";

const cx = classNames.bind(styles);

type Props = {
    value: string;
    onShowList?: () => void;
    readOnly?: boolean;
};

const SystemPromptSettings = ({ value, onShowList, readOnly }: Props) => {
    const handleChangePrompt = () => {
        // TODO: 프롬프트 상세 조회/변경 모달 연동
    };
    const handleAddPrompt = () => {
        // TODO: 프롬프트 추가 모달 연동
    };
    const handleDeletePrompt = () => {
        // TODO: 프롬프트 삭제 확인 연동
    };

    // 문서요약/QA 등에서 부모가 값을 관리하지 않더라도 사용자가 입력 가능하도록 로컬 상태 사용
    const [text, setText] = useState<string>(value || "");
    useEffect(() => {
        setText(value || "");
    }, [value]);

    return (
        <div className={cx("wrap")}>
            <div className={cx("header")}>
                <div className={cx("title")}>시스템 프롬프트 설정</div>
                <div className={cx("actions")}>
                    <button type="button" className={cx("button")} onClick={handleAddPrompt}>
                        <span className={cx("icon", "iconAdd")} />
                        <span>프롬프트 추가</span>
                    </button>
                    <button type="button" className={cx("button")} onClick={onShowList}>
                        <span className={cx("icon", "iconChange")} />
                        <span>프롬프트 목록</span>
                    </button>
                    {/* <button type="button" className={cx("button")} onClick={handleDeletePrompt}>
                        <span className={cx("icon", "iconDelete")} />
                        <span>삭제</span>
                    </button> */}
                </div>
            </div>
            <textarea
                className={cx("textarea")}
                rows={8}
                placeholder="시스템 프롬프트를 입력하세요"
                value={text}
                onChange={(e) => setText(e.target.value)}
                readOnly={!!readOnly}
            />
        </div>
    );
};

export default SystemPromptSettings;
