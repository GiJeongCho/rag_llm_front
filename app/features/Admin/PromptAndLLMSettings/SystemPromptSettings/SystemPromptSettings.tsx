import styles from "./SystemPromptSettings.module.scss";
import classNames from "classnames/bind";
import { useEffect, useState } from "react";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type Props = {
    value: string;
    onShowList?: () => void;
    readOnly?: boolean;
    systemPromptPreview?: string;
    templateBadgeLabel?: string;
    onChangeText?: (text: string) => void;
    isFresh?: boolean;
    showPreview?: boolean;
    docPromptValue?: string;
    onChangeDocPrompt?: (text: string) => void;
};

const SystemPromptSettings = ({ value, onShowList, readOnly, systemPromptPreview, templateBadgeLabel, onChangeText, isFresh, showPreview = true, docPromptValue, onChangeDocPrompt }: Props) => {
    const { tx } = useI18n();
    const handleChangePrompt = () => {

    };
    const handleAddPrompt = () => {

    };
    const handleDeletePrompt = () => {

    };

    const [text, setText] = useState<string>(value || "");
    const [userText, setUserText] = useState<string>(docPromptValue || "");
    useEffect(() => {
        setText(value || "");
    }, [value]);
    useEffect(() => {
        setUserText(docPromptValue || "");
    }, [docPromptValue]);
    // 선택된 템플릿 프리뷰가 존재하고 현재 편집 텍스트가 비어있다면 프리뷰로 초기화
    useEffect(() => {
        const hasPreview = Boolean(systemPromptPreview && systemPromptPreview.trim().length > 0);
        const isEmpty = !text || text.trim().length === 0;
        if (hasPreview && isEmpty && !readOnly) {
            setText(systemPromptPreview as string);
            if (onChangeText) onChangeText(systemPromptPreview as string);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [systemPromptPreview]);

    return (
        <div className={cx("wrap")}>
            {/* 상단 프리뷰 영역 제거 */}
            <div>
                <div>
                    <div className={cx("header")}>
                        <div className={cx("title")}>{tx("시스템 프롬프트 설정", "System prompt settings")}</div>
                        <div className={cx("actions")}>
                            <button type="button" className={cx("button")} onClick={onShowList}>
                                <img src="/edit.svg" alt="" />
                                <span>{tx("프롬프트 목록", "Prompt list")}</span>
                            </button>
                        </div>

                    </div>
                    <textarea
                        className={cx("sys_textarea")}
                        rows={3}
                        placeholder={tx("시스템 프롬프트를 입력하세요", "Enter system prompt")}
                        value={text}
                        onChange={(e) => {
                            if (readOnly) return;
                            setText(e.target.value);
                            if (onChangeText) onChangeText(e.target.value);
                        }}
                        disabled={!!readOnly}
                    />
                </div>
                <div className={cx("header")}>
                    <div className={cx("title")}>{tx("유저 프롬프트 설정", "User prompt settings")}</div>
                    <div className={cx("actions")}>{/* user prompt actions (kept empty) */}</div>
                </div>
            </div>
            <textarea
                className={cx("textarea")}
                rows={8}
                placeholder={tx("유저 프롬프트를 입력하세요", "Enter user prompt")}
                value={userText}
                onChange={(e) => {
                    if (readOnly) return;
                    setUserText(e.target.value);
                    if (onChangeDocPrompt) onChangeDocPrompt(e.target.value);
                }}
                disabled={!!readOnly}
            />
        </div>
    );
};

export default SystemPromptSettings;
