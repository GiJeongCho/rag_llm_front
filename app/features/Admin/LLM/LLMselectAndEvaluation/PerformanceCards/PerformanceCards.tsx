import React from "react";
import classNames from "classnames/bind";
import styles from "./PerformanceCards.module.scss";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);
const TypewriterText = ({ text }: { text: string }) => {
    const [display, setDisplay] = React.useState("");
    const full = text || "";
    React.useEffect(() => {
        setDisplay("");
        if (!full) return;
        let i = 0;
        const id = window.setInterval(() => {
            i = i + 1;
            setDisplay(full.slice(0, i));
            if (i >= full.length) window.clearInterval(id);
        }, 10); 
        return () => window.clearInterval(id);
    }, [full]);
    return <p className={cx("desc")}>{display}</p>;
};

type CardProps = {
    title: string;
    rouge?: number;
    acc?: number;
    body: string;
    onSetDefault?: (modelName: string) => void;
};

const Card = ({ title, rouge, acc, body, onSetDefault, selected }: CardProps & { selected?: boolean }) => {
    const { tx } = useI18n();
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
                            {selected && <div className={cx("badge")}>{tx("기본", "Default")}</div>}
                        </div>
                    <div className={cx("score")}>
                        {typeof rouge === "number" && (
                            <span>ROUGE Score: {Math.round(rouge)}%</span>
                        )}
                        {typeof rouge === "number" && typeof acc === "number" && <span>&nbsp;|&nbsp;</span>}
                        {typeof acc === "number" && (
                            <span>ROUGE Score: {acc}</span>
                        )}
                    </div>
                </div>
                <div className={cx("card_body")}>
                    <TypewriterText text={body} />
                </div>
            </div>
            {/* <div className={cx("actions")}>
                        <button type="button" className={cx("btn")}>{tx("기본 모델로 설정", "Set as default")}</button>
                    </div> */}
        </div>

    );
};

type Props = { 
    items?: CardProps[];
    onSetDefaultModel?: (modelName: string) => void;
};

const PerformanceCards = ({ items, onSetDefaultModel }: Props) => {
    const { tx } = useI18n();
    const [selectedModel, setSelectedModel] = React.useState<string | null>(null);

    const list: CardProps[] = items ?? [];

    const handleSetDefaultModel = (modelName: string) => {
        setSelectedModel(modelName);
        if (onSetDefaultModel) onSetDefaultModel(modelName);
    };

    return (
        <section className={cx("section")} aria-labelledby="perf-title">
            <h2 id="perf-title" className={cx("section_title")}>{tx("일괄 성능 테스트 선택", "Bulk performance test selection")}</h2>
            <p className={cx("section_desc")}>{tx("모델을 선택 하시면 기본 모델로 설정이 됩니다.", "Selecting a card sets it as the default model.")}</p>
            <div className={cx("grid")}>
                {list.map((x, i) => (
                    <Card key={`${x.title}-${i}`} {...x} onSetDefault={handleSetDefaultModel} selected={selectedModel === x.title} />
                ))}
            </div>
        </section>
    );
};

export default PerformanceCards;

