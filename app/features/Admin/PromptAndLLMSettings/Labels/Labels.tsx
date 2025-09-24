import styles from "./Labels.module.scss";
import classNames from "classnames/bind";
import { useMemo } from "react";

const cx = classNames.bind(styles);

type LabelItem = { name: string; value: string; multiline?: boolean; description?: string };

type Props = {
    items: LabelItem[];
    onChange: (name: string, value: string) => void;
};

const toDots = (yyyyMmDd: string): string => {
    if (!yyyyMmDd) return "";
    const parts = yyyyMmDd.split("-");
    if (parts.length !== 3) return yyyyMmDd;
    return `${parts[0]}.${parts[1]}.${parts[2]}`;
};

const toHyphens = (yyyyMmDdDots: string): string => {
    if (!yyyyMmDdDots) return "";
    const cleaned = yyyyMmDdDots.replace(/\./g, "-");
    const parts = cleaned.split("-");
    if (parts.length !== 3) return "";
    return `${parts[0]}-${parts[1]}-${parts[2]}`;
};

const splitRange = (value: string): { start: string; end: string } => {
    const [a = "", b = ""] = value.split("~").map((s) => s.trim());
    return { start: a, end: b };
};

const Labels = ({ items, onChange }: Props) => {
    const itemsMap = useMemo(() => new Map(items.map((it) => [it.name, it.value])), [items]);

    const renderEditor = (label: LabelItem) => {
        if (["일정", "보고 일시", "회의일시"].includes(label.name)) {
            const { start, end } = splitRange(label.value);
            const startInput = toHyphens(start);
            const endInput = toHyphens(end);

            const onStartChange = (v: string) => {
                const newStart = toDots(v);
                const merged = [newStart, end].filter(Boolean).join(" ~ ");
                onChange(label.name, merged);
            };
            const onEndChange = (v: string) => {
                const newEnd = toDots(v);
                const merged = [start, newEnd].filter(Boolean).join(" ~ ");
                onChange(label.name, merged);
            };

            return (
                <div className={cx("rangeWrap")}>
                    <input
                        className={cx("dateInput")}
                        type="date"
                        value={startInput}
                        onChange={(e) => onStartChange(e.target.value)}
                    />
                    <span className={cx("tilde")}>
                        ~
                    </span>
                    <input
                        className={cx("dateInput")}
                        type="date"
                        value={endInput}
                        onChange={(e) => onEndChange(e.target.value)}
                    />
                </div>
            );
        }

        if (label.multiline) {
            return (
                <textarea
                    rows={3}
                    value={label.value}
                    placeholder="내용을 입력하세요"
                    onChange={(e) => onChange(label.name, e.target.value)}
                    className={cx("textarea")}
                />
            );
        }

        return (
            <input
                type="text"
                value={label.value}
                placeholder="값을 입력하세요"
                onChange={(e) => onChange(label.name, e.target.value)}
                className={cx("inputText")}
            />
        );
    };

    return (
        <div className={cx("labelsCard")}>
            <div className={cx("tableHeader")}>
                <div>레이블</div>
                <div>예제 입력</div>
                <div>설명</div>
                <div className={cx("headerDelete")}>
                    <span>삭제</span>
                </div>
            </div>
            <div className={cx("rows")}>
                {items.map((label) => (
                    <div key={label.name} className={cx("row")}>
                        <div className={cx("cellLabel")}>{label.name}</div>
                        <div className={cx("cellValue")}>
                            {renderEditor(label)}
                        </div>
                        <div className={cx("cellDesc")}>
                            <input
                                type="text"
                                value={label.description ?? ""}
                                placeholder="설명을 입력하세요"
                                onChange={(e) => onChange(`${label.name}__desc`, e.target.value)}
                                className={cx("descInput")}
                            />
                        </div>
                        <button type="button" className={cx("cellDelete")} aria-label="삭제">
                            <span className={cx("deleteIcon")} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export type { LabelItem };
export default Labels;
