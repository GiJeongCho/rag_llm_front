import classNames from "classnames/bind";
import styles from "./LearningParamsSection.module.scss";
import React, { useState } from "react";
import Modal from "~/shared/ui/Modal/Modal";
import api from "~/api";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

type Props = {
    onChange?: (v: { baseModelName: string; saveModelName: string; systemPrompt: string }) => void;
    baseModelOptions?: string[];
    systemPromptOptions?: Array<{ value: string; label: string; systemPrompt: string }>;
};

const LearningParamsSection = ({ onChange, baseModelOptions, systemPromptOptions }: Props) => {
    const { tx } = useI18n();
    const [baseModel, setBaseModel] = useState("");
    const [modelName, setModelName] = useState("");
    const [systemPrompt, setSystemPrompt] = useState("You are a helpful assistant.");
    const [notFoundOpen, setNotFoundOpen] = useState(false);
    const [notFoundFile, setNotFoundFile] = useState<string>("");
    const [datasetName, setDatasetName] = useState<string>("");
    const [datasetList, setDatasetList] = useState<string[]>([]);
    const [showDatasetList, setShowDatasetList] = useState<boolean>(false);
    const [isDatasetLoading, setIsDatasetLoading] = useState<boolean>(false);

    const extractFileName = (label: string): string => {
        const parts = String(label || "").split(" - ");
        if (parts.length >= 2) return parts[parts.length - 1].trim();
        return String(label || "").trim();
    };

    const downloadByFileName = async (name: string) => {
        const file = extractFileName(name);
        if (!file) return;
        try {
            const res = await api.instance.get(`/v1/admin/llm/feedback-datasets`, {
                params: { file },
                responseType: "blob",
            });
            const ct = String((res as any)?.headers?.["content-type"] || "");
            if (ct.includes("application/json")) {
                setNotFoundFile(file);
                setNotFoundOpen(true);
                return;
            }
            const blob = res.data as Blob;
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = file;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch (e) {
            setNotFoundFile(file);
            setNotFoundOpen(true);
        }
    };

    return (
        <section className={cx("section")} aria-labelledby="learn-params-title">
            <h2 id="learn-params-title" className={cx("title")}>
                {tx("기본 학습 파라미터", "Basic training parameters")}
            </h2>
            <div className={cx("field")}>
                <label className={cx("label")}>{tx("학습 대상 모델", "Base model")}</label>
                <select
                    className={cx("select")}
                    value={baseModel}
                    onChange={(e) => {
                        const v = e.target.value;
                        setBaseModel(v);
                        if (onChange) onChange({ baseModelName: v, saveModelName: modelName, systemPrompt });
                    }}
                >
                    <option value="">{tx("학습 대상 모델을 선택해주세요.", "Select a base model")}</option>
                    {(Array.isArray(baseModelOptions) ? baseModelOptions : []).map((m) => (
                        <option key={`finetune-base-${m}`} value={m}>{m}</option>
                    ))}
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label")}>{tx("모델 이름", "Model name")}</label>
                    <p>{tx("공백 없이 입력해주세요.", "No spaces allowed.")}</p>
                </div>
                <input className={cx("input")} value={modelName} onChange={(e) => { const v = e.target.value; setModelName(v); if (onChange) onChange({ baseModelName: baseModel, saveModelName: v, systemPrompt }); }} placeholder={tx("저장할 모델 이름을 입력해주세요.", "Enter a name for the tuned model.")} />
            </div>
            <div className={cx("field")}>
                <label className={cx("label")}>{tx("시스템 프롬프트", "System prompt")}</label>
                <select
                    className={cx("select")}
                    value={systemPrompt}
                    onChange={(e) => {
                        const v = e.target.value;
                        setSystemPrompt(v);
                        if (onChange) onChange({ baseModelName: baseModel, saveModelName: modelName, systemPrompt: v });
                    }}
                >
                    <option value="">{tx("프롬프트를 선택해주세요.", "Select a prompt")}</option>
                    {(Array.isArray(systemPromptOptions) ? systemPromptOptions : []).map((opt) => (
                        <option key={`finetune-sys-${opt.value}`} value={opt.systemPrompt}>{opt.label}</option>
                    ))}
                </select>
            </div>
            <div className={cx("field")}>
                <div>
                    <label className={cx("label", "dataset_down_label")}>{tx("Dataset 다운로드", "Download dataset")}</label>
                    <p>{tx("빈 칸으로 입력 시 파일 목록이 나옵니다.", "Leave empty to list files.")}</p>
                </div>

                <div className={cx("dataset_down")}>
                    <input
                        type="text"
                        className={cx("dataset_down_input")}
                        placeholder={tx("다운로드할 파일명을 입력해주세요.   ex) feedback_qna_p0.csv", "Enter a filename to download.   ex) feedback_qna_p0.csv")}
                        value={datasetName}
                        onChange={(e) => setDatasetName(e.target.value)}
                    />
                    <button
                        className={cx("dataset_down_btn")}
                        onClick={async () => {
                            const name = (datasetName || "").trim();
                            if (name.length === 0) {
                                setIsDatasetLoading(true);
                                try {
                                    const res = await api.v1.feedbackDatasetsV1AdminLlmFeedbackDatasetsGet();
                                    const raw = (res as any)?.data ?? res;
                                    const data: any = (raw as any)?.data ?? raw;
                                    const names: string[] = [];
                                    const walk = (node: any, taskHint?: string) => {
                                        if (!node) return;
                                        if (Array.isArray(node)) {
                                            node.forEach(it => walk(it, taskHint));
                                            return;
                                        }
                                        if (typeof node === "object") {
                                            const keys = Object.keys(node);
                                            // 태스크 키 감지
                                            const taskKeys = ["qna", "doc_gen", "summary"];
                                            for (const k of taskKeys) {
                                                if (Array.isArray(node[k])) {
                                                    node[k].forEach((it: any) => {
                                                        const fname = String(it?.file ?? it?.name ?? "");
                                                        if (fname) names.push(`${k} - ${fname}`);
                                                    });
                                                }
                                            }
                                            // 일반 객체에서도 file/name 수집
                                            const fname = String(node?.file ?? node?.name ?? "");
                                            if (fname) names.push(taskHint ? `${taskHint} - ${fname}` : fname);
                                            // 하위 키 순회
                                            keys.forEach(k => {
                                                if (!taskKeys.includes(k)) walk(node[k], taskKeys.includes(k) ? k : taskHint);
                                            });
                                            return;
                                        }
                                        // 원시 타입은 무시
                                    };

                                    walk(data);
                                    // 중복 제거
                                    const uniq = Array.from(new Set(names)).filter(Boolean) as string[];
                                    setDatasetList(uniq);
                                    setShowDatasetList(true);
                                } catch (e) {
                                    setDatasetList([]);
                                    setShowDatasetList(true);
                                } finally {
                                    setIsDatasetLoading(false);
                                }
                                return;
                            }
                            try {
                                const res = await api.instance.get(`/v1/admin/llm/feedback-datasets`, {
                                    params: { file: name },
                                    responseType: "blob",
                                });

                                // 파일이 없을 때 서버가 JSON 응답을 줄 수 있으므로 content-type 점검
                                const ct = String((res as any)?.headers?.["content-type"] || "");
                                if (ct.includes("application/json")) {
                                    setNotFoundFile(name);
                                    setNotFoundOpen(true);
                                    return;
                                }

                                const blob = res.data as Blob;
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = name;
                                document.body.appendChild(a);
                                a.click();
                                a.remove();
                                URL.revokeObjectURL(url);
                            } catch (e) {
                                setNotFoundFile(name);
                                setNotFoundOpen(true);
                            }
                        }}
                    >{tx("저장", "Download")}</button>
                </div>
                <div className={cx("dataset_list", { open: showDatasetList })}>
                    {isDatasetLoading && (
                        <div style={{ padding: 8, fontSize: 14 }}>{tx("불러오는 중...", "Loading...")}</div>
                    )}
                    {!isDatasetLoading && (
                        <ul>
                            {datasetList.map((fname: string, idx: number) => (
                                <li
                                    key={`ds-${idx}`}
                                    onClick={() => downloadByFileName(fname)}
                                    role="button"
                                    aria-label={tx(`다운로드 ${fname}`, `Download ${fname}`)}
                                    tabIndex={0}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); downloadByFileName(fname); } }}
                                >
                                    {fname}
                                </li>
                            ))}
                            {datasetList.length === 0 && (
                                <p>{tx("표시할 파일이 없습니다.", "No files to display.")}</p>
                            )}
                        </ul>
                    )}
                </div>
            </div>
            {/* 상위 전달 */}
            <input type="hidden" value={baseModel + modelName + systemPrompt} onChange={() => { }}
                aria-hidden
                onFocus={() => { }}
                onBlur={() => { }}
            />
            <Modal
                isOpen={notFoundOpen}
                onClose={() => setNotFoundOpen(false)}
                title={tx("파일을 찾을 수 없습니다", "File not found")}
                size="sm"
            >
                <div style={{ fontSize: 16 }}>
                    {tx("없는 파일입니다:", "File not found:")} {notFoundFile}
                    <p className={cx("notFoundModal_ex")}> ex) feedback_qna_p0.csv</p>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
                    <button className={cx("dataset_down_btn")} onClick={() => setNotFoundOpen(false)}>
                        {tx("확인", "OK")}
                    </button>
                </div>
            </Modal>
        </section>
    );
};

export default React.memo(LearningParamsSection);


