import React from "react";
import classNames from "classnames/bind";
import styles from "./PerformanceCards.module.scss";

const cx = classNames.bind(styles);

type CardProps = { 
    title: string; 
    rouge?: number; 
    body: string; 
    onSetDefault?: (modelName: string) => void;
};

const Card = ({ title, rouge, body, onSetDefault, selected }: CardProps & { selected?: boolean }) => {
    const handleSetDefault = () => {
        if (onSetDefault) {
            onSetDefault(title);
        }
    };

    return (
        <div>
            <div className={cx("card", { selected })}  onClick={handleSetDefault}>
                <div className={cx("card_header")}>
                        <div className={cx("header_left")}>
                            <div className={cx("card_title")}>{title}</div>
                            {selected && <div className={cx("badge")}>기본</div>}
                        </div>
                    {typeof rouge === "number" && (
                        <div className={cx("score")}>
                            <span>ROUGE Score: {Math.round(rouge)}%</span>
                        </div>
                    )}
                </div>
                <div className={cx("card_body")}>
                    <p className={cx("desc")}>{body}</p>
                    
                </div>
            </div>
            {/* <div className={cx("actions")}>
                        <button type="button" className={cx("btn")}>기본 모델로 설정</button>
                    </div> */}
        </div>

    );
};

type Props = { 
    items?: CardProps[];
    onSetDefaultModel?: (modelName: string) => void;
};

const PerformanceCards = ({ items, onSetDefaultModel }: Props) => {
    const [selectedModel, setSelectedModel] = React.useState<string | null>(null);

    const list: CardProps[] = items ?? [
        { title: "모델1", rouge: 85, body: "샘플 본문 텍스트입니다.", onSetDefault: onSetDefaultModel },
        { title: "모델2", rouge: 73, body: "샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플 본문 텍스트입니다.샘플", onSetDefault: onSetDefaultModel },
                { title: "모델3", rouge: 92, body: "샘플 본문 텍스트입니다.", onSetDefault: onSetDefaultModel },
    ];

    const handleSetDefaultModel = (modelName: string) => {
        setSelectedModel(modelName);
        if (onSetDefaultModel) onSetDefaultModel(modelName);
    };

    return (
        <section className={cx("section")} aria-labelledby="perf-title">
            <h2 id="perf-title" className={cx("section_title")}>일괄 성능 테스트 선택</h2>
            <p className={cx("section_desc")}>모델을 선택 하시면 기본 모델로 설정이 됩니다.</p>
            <div className={cx("grid")}>
                {list.map((x, i) => (
                    <Card key={`${x.title}-${i}`} {...x} onSetDefault={handleSetDefaultModel} selected={selectedModel === x.title} />
                ))}
            </div>
        </section>
    );
};

export default PerformanceCards;

