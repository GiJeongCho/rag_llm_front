import { useMemo, useState } from "react";
import classNames from "classnames/bind";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";
import styles from "./SystemPromptAndReference.module.scss";
import ModelPickersAndTest from "../ModelPickersAndTest/ModelPickersAndTest";
import { useModelListQuery } from "../../hooks/useModelListQuery";

const cx = classNames.bind(styles);

type UploadedFile = { id: string; name: string; size: number };

type Props = {
    onChangePrompt?: (text: string) => void;
    onUploadFiles?: (files: File[]) => void;
};

const SystemPromptAndReference = ({ onChangePrompt, onUploadFiles }: Props) => {
    const [systemPrompt, setSystemPrompt] = useState("");
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const { data: modelList } = useModelListQuery("all");
    const modelNames = (modelList ?? []).map((m) => m.name);
    const pickerModels = ["bge_m3", "qwen3_0_6b", "qwen3_4b"];

    const handleFiles = (incoming: File[]) => {
        const mapped = incoming.map((f) => ({ id: `${f.name}-${f.size}-${f.lastModified}`, name: f.name, size: f.size }));
        setFiles((prev) => [...prev, ...mapped]);
        if (onUploadFiles) onUploadFiles(incoming);
    };

    const totalCount = files.length;
    const humanReadableSize = useMemo(() => {
        const total = files.reduce((acc, f) => acc + f.size, 0);
        if (total < 1024) return `${total} B`;
        if (total < 1024 * 1024) return `${Math.round(total / 1024)} KB`;
        return `${(total / (1024 * 1024)).toFixed(1)} MB`;
    }, [files]);

    return (
        <section className={cx("section")} aria-labelledby="sys-prompt-title">
            <h2 id="sys-prompt-title" className={cx("section_title")}>출장 계획서 모델평가</h2>

            <div className={cx("card")} aria-labelledby="sys-select-title">
                <div className={cx("card_header")}>
                    <div>
                        <div className={cx("card_title")} id="sys-select-title">시스템 프롬프트 선택</div>
                        <select className={cx("prompt_select")}>
                            <option value="none">프롬프트 없음</option>
                            <option value="basic">기본 프롬프트</option>
                            <option value="custom1">커스텀 프롬프트 1</option>
                        </select>
                    </div>
                </div>

                <div className={cx("prompt_input_wrap")}>
                    <label className={cx("label")} htmlFor="prompt-input">프롬프트 입력</label>
                    <textarea
                        id="prompt-input"
                        className={cx("prompt_textarea")}
                        placeholder="[출장계획서 내용...] 이하, 이것을 틀에 맞게 작성해줘."
                        value={systemPrompt}
                        onChange={(e) => {
                            setSystemPrompt(e.target.value);
                            if (onChangePrompt) onChangePrompt(e.target.value);
                        }}
                        rows={4}
                    />
                </div>

                <div className={cx("upload_wrap")} aria-labelledby="upload-title">
                    <div className={cx("upload_header")}>
                        <div className={cx("upload_title")} id="upload-title">참조 파일 업로드</div>
                        <div className={cx("upload_meta")}>
                            <span>총 {totalCount}개</span>
                            <span className={cx("divider")} />
                            <span>{humanReadableSize}</span>
                        </div>
                    </div>

                    <div className={cx("drop_flex")}>
                        <div className={cx("dropzone_container")}>
                            <Dropzone
                                onFiles={handleFiles}
                                multiple={true}
                                activeClassName={cx("drag_active")}

                            />
                        </div>

                        {files.length > 0 && (
                            <ul className={cx("file_list")} aria-label="업로드된 파일 목록">
                                {files.map((f) => (
                                    <li key={f.id} className={cx("file_item")}>
                                        <span className={cx("file_dot")} />
                                        <span className={cx("file_name")}>{f.name}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        
                    </div>

                </div>
                <div className={cx("model_pickers_wrap")}>
                    <ModelPickersAndTest modelOptions={pickerModels} />
                </div>
            </div>
        </section>
        
    );
};

export default SystemPromptAndReference;


