import classNames from "classnames/bind";
import styles from "./Settings.module.scss";
import { useMemo, useState } from "react";

const cx = classNames.bind(styles);

type Mode = "채팅" | "지시문";

const Settings = () => {
    const [selectedModel, setSelectedModel] = useState("모델 설정");
    const [mode, setMode] = useState<Mode>("채팅");
    const [historyCount, setHistoryCount] = useState<number>(20);
    const [temperature, setTemperature] = useState<number>(0.7);
    const [topP, setTopP] = useState<number>(0.7);
    const [rejectMessage, setRejectMessage] = useState(
        "There is no relevant information in this workspace to answer your query."
    );


    const modelOptions = useMemo(() => [
        "모델 설정",
        "gpt-4o-mini",
        "gpt-4o",
        "claude-3.5-sonnet",
    ], []);

    const historyOptions = useMemo(() => [10, 20, 30, 45], []);

    return (
        <section className={cx("settings")}>
            <div className={cx("group")}>
                <div className={cx("group_header")}>
                    <h2 className={cx("group_title")}>LLM 설정</h2>
                    <p className={cx("group_desc")}>사용할 모델을 선택하는 설정</p>
                </div>
                <div className={cx("field_row")}>
                    <label className={cx("label")} htmlFor="model">모델 설정</label>
                    <select id="model" className={cx("select")} value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
                        {modelOptions.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className={cx("group")}>
                <div className={cx("group_header")}>
                    <h2 className={cx("group_title")}>채팅 모드</h2>
                    <p className={cx("group_desc")}>채팅 문서 내용을 찾습니다. 그리고 LLM의 일반 지식을 같이 사용하여 답변을 제공합니다.</p>
                </div>
                <div className={cx("field_row")}>
                    <label className={cx("label")} htmlFor="mode">채팅 모드</label>
                    <select id="mode" className={cx("select")} value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                        <option value="채팅">채팅</option>
                        <option value="지시문">지시문</option>
                    </select>
                </div>
            </div>


            <div className={cx("group")}>
                <div className={cx("group_header")}>
                    <h2 className={cx("group_title")}>쿼리 모드 거부 응답 메시지</h2>
                    <p className={cx("group_desc")}>쿼리 모드에서 응답에 사용할 수 있는 컨텍스트를 찾을 수 없을 때 거부 응답 내용을 작성합니다.</p>
                </div>
                <div className={cx("field_row")}>
                    <label className={cx("label")} htmlFor="mode">메시지 작성</label>
                    <input
                        id="rejectMessage"
                        className={cx("input")}
                        type="text"
                        value={rejectMessage}
                        onChange={(e) => setRejectMessage(e.target.value)}
                    />
                </div>
            </div>

            <div className={cx("group")}>
                <div className={cx("group_header")}>
                    <h2 className={cx("group_title")}>채팅 기록</h2>
                    <p className={cx("group_desc")}>
                        응답의 단기 메모리에 포함될 이전 채팅의 수입니다. 추천 20개 45개 이상의 메시지 크기에 따라 채팅 실패가 발생할 수 있습니다.
                    </p>
                </div>
                <div className={cx("field_row")}>
                    <label className={cx("label")} htmlFor="history">개수</label>
                    <select id="history" className={cx("select")} value={historyCount} onChange={(e) => setHistoryCount(Number(e.target.value))}>
                        {historyOptions.map((n) => (
                            <option key={n} value={n}>{n}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className={cx("group")}>
                <div className={cx("group_header")}>
                    <h2 className={cx("group_title")}>LLM temperature</h2>
                    <p className={cx("group_desc")}>
                        이 설정은 LLM 응답이 얼마나 "창의적"일지를 제어합니다. 숫자가 높을수록 창의적입니다. 일부 모델에서는 너무 높게 설정하면 일관성 없는 응답이 나올 수 있습니다. 대부분의 LLM은 유효한 값의 다양한 허용 범위를 가지고 있습니다.
                    </p>
                </div>
                <div className={cx("field_row")}>
                    <label className={cx("label")} htmlFor="temperature">값</label>
                    <input id="temperature" className={cx("input")} type="number" min={0} max={2} step={0.1} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} />
                </div>
            </div>

            <div className={cx("group")}>
                <div className={cx("group_header")}>
                    <h2 className={cx("group_title")}>Top P</h2>
                    <p className={cx("group_desc")}>
                        응답 생성 시 확률이 높은 토큰을 좀 더 많이 사용합니다. 높을수록 다양성이 증가합니다.
                    </p>
                </div>
                <div className={cx("field_row")}>
                    <label className={cx("label")} htmlFor="topP">값</label>
                    <input id="topP" className={cx("input")} type="number" min={0} max={1} step={0.05} value={topP} onChange={(e) => setTopP(Number(e.target.value))} />
                </div>
            </div>
        </section>
    );
}

export default Settings;