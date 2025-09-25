import styles from "./SystemPromptSettings.module.scss";
import classNames from "classnames/bind";
import { useEffect, useState } from "react";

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
    const handleChangePrompt = () => {

    };
    const handleAddPrompt = () => {

    };
    const handleDeletePrompt = () => {

    };

    const [text, setText] = useState<string>(value || "");
    useEffect(() => {
        setText(value || "");
    }, [value]);

    return (
        <div className={cx("wrap")}>
            {showPreview && (
                <div className={cx("preview")}>
                    <div className={cx("preview_header")}> 
                        <div className={cx("preview_label")}>시스템 프롬프트</div>
                        {/* {templateBadgeLabel && (
                            <span className={cx("badge")}>{templateBadgeLabel}</span>
                        )} */}
                    </div>
                    <div className={cx("preview_box")}>
                        {(!systemPromptPreview || systemPromptPreview.trim().length === 0) ? (
                            <input
                                type="text"
                                className={cx("preview_box")}
                                placeholder="시스템 프롬프트를 입력하세요"
                                value={docPromptValue ?? ""}
                                onChange={(e) => {
                                    if (onChangeDocPrompt) onChangeDocPrompt(e.target.value);
                                }}
                            />
                        ) : (
                            systemPromptPreview
                        )}
                    </div>
                </div>
            )}
            <div className={cx("header")}>
                <div className={cx("title")}>시스템 프롬프트 설정</div>
                <div className={cx("actions")}>
                    {/* <button type="button" className={cx("button")} onClick={handleAddPrompt}>
                        <span className={cx("icon", "iconAdd")} />
                        <span>프롬프트 추가</span>
                    </button> */}
                    <button type="button" className={cx("button")} onClick={onShowList}>
                        <img src="/edit.svg" alt="" />
                        {/* <span className={cx("icon", "iconChange")} /> */}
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
                onChange={(e) => {
                    if (readOnly) return;
                    setText(e.target.value);
                    if (onChangeText) onChangeText(e.target.value);
                }}
                disabled={!!readOnly}
            />
        </div>
    );
};

export default SystemPromptSettings;
