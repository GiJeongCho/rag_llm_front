import styles from "./Labels.module.scss";
import classNames from "classnames/bind";
import { useMemo, useState } from "react";
import useI18n from "~/shared/hooks/useI18n";

const cx = classNames.bind(styles);

// CHANGED: LabelItem now supports `type` and `description`.
// type can be used to control which editor is rendered for the example value.
// Allowed types: 'text' | 'date' | 'date-range' | 'number' | 'textarea'
type LabelItem = { name: string; value: string; multiline?: boolean; description?: string; type?: "text" | "date" | "date-range" | "number" | "textarea" };

type Props = {
    items: LabelItem[];
    onChange: (name: string, value: string) => void;
    // New optional callbacks (parent may provide):
    onDelete?: (name: string) => void; // called when 삭제 button is clicked
    onChangeType?: (name: string, type?: LabelItem["type"]) => void; // called when type select changes
    onChangeDescription?: (name: string, desc: string) => void; // called when description input changes
    onAddLabel?: (label: LabelItem) => void; // called when add button clicked
    onRename?: (prevName: string, nextName: string) => void; // called when label name renamed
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

// CHANGED: component now accepts optional callbacks for delete/type/description changes.
const Labels = ({ items, onChange, onDelete, onChangeType, onChangeDescription, onAddLabel, onRename }: Props) => {
    const { tx } = useI18n();
    const itemsMap = useMemo(() => new Map(items.map((it) => [it.name, it.value])), [items]);
    const isReserved = (name: string) => name === "내용 및 요청 사항" || name === "내용 및 요청사항";
    const [editingNameFor, setEditingNameFor] = useState<string | null>(null);
    const [editingNameValue, setEditingNameValue] = useState<string>("");

    const startRename = (name: string) => {
        setEditingNameFor(name);
        setEditingNameValue(name);
    };

    const commitRename = (prevName: string) => {
        const next = editingNameValue.trim();
        setEditingNameFor(null);
        if (!next || next === prevName) return;
        if (onRename) onRename(prevName, next);
    };

    const handleAdd = () => {
        if (!onAddLabel) return;
        // generate unique default name
        const base = tx("새 레이블", "New label");
        let candidate = base;
        let idx = 1;
        const nameSet = new Set(items.map((i) => i.name));
        while (nameSet.has(candidate)) {
            candidate = `${base} ${idx++}`;
        }
        const newLabel: LabelItem = { name: candidate, value: "", type: "text" };
        onAddLabel(newLabel);
        setEditingNameFor(candidate);
        setEditingNameValue(candidate);
    };

    // Render editor according to label.type when provided. Falls back to name heuristics and multiline flag.
    const renderEditor = (label: LabelItem) => {
        // date-range (explicit type or known label names)
        if (label.type === "date-range" || (label.type === undefined && ["일정", "보고 일시", "회의일시"].includes(label.name))) {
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

        // textarea
        if (label.type === "textarea" || label.multiline) {
            return (
                <textarea
                    rows={2}
                    value={label.value}
                    placeholder={tx("내용을 입력하세요", "Enter content")}
                    onChange={(e) => onChange(label.name, e.target.value)}
                    className={cx("textarea")}
                />
            );
        }

        // single date
        if (label.type === "date") {
            const dateValue = toHyphens(label.value);
            return (
                <input
                    className={cx("dateInput")}
                    type="date"
                    value={dateValue}
                    onChange={(e) => onChange(label.name, toDots(e.target.value))}
                />
            );
        }

        // number or default text
        return (
            <input
                type={label.type === "number" ? "number" : "text"}
                value={label.value}
                placeholder={tx("값을 입력하세요", "Enter value")}
                onChange={(e) => onChange(label.name, e.target.value)}
                className={cx("inputText")}
            />
        );
    };

    return (
        <div>
            <div className={cx("addLabel")}>
                <p onClick={handleAdd}>
                    <img src="/plus.svg" alt="" /> <span>{tx("레이블 추가", "Add label")}</span></p>
            </div>
            <div className={cx("labelsCard")}>
                <div className={cx("tableHeader")}>
                    <div>{tx("레이블", "Label")}</div>
                    <div>{tx("타입", "Type")}</div>
                    <div>{tx("예제 입력", "Example input")}</div>
                    <div>{tx("설명", "Description")}</div>
                    <div className={cx("headerDelete")}>
                        <span>{tx("삭제", "Delete")}</span>
                    </div>
                </div>
                <div className={cx("rows")}>
                    {items.map((label) => (
                        <div key={label.name} className={cx("row")}>
                            <div className={cx("cellLabel")}>
                                <div className={cx("labelName")} onDoubleClick={() => { if (!isReserved(label.name)) startRename(label.name); }}>
                                    {editingNameFor === label.name && !isReserved(label.name) ? (
                                        <input
                                            className={cx("inputText")}
                                            value={editingNameValue}
                                            onChange={(e) => setEditingNameValue(e.target.value)}
                                            onBlur={() => commitRename(label.name)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") commitRename(label.name);
                                                if (e.key === "Escape") setEditingNameFor(null);
                                            }}
                                            autoFocus
                                        />
                                    ) : (
                                        label.name
                                    )}
                                </div>
                            </div>

                            <div className={cx("cellType")}>
                                <select
                                    value={label.type ?? "text"}
                                    onChange={(e) => {
                                        const next = e.target.value as LabelItem["type"];
                                        if (onChangeType) onChangeType(label.name, next);
                                    }}
                                    className={cx("typeSelect")}
                                >
                                    <option value="text">{tx("텍스트", "Text")}</option>
                                    <option value="textarea">{tx("멀티라인", "Multiline")}</option>
                                    <option value="date">{tx("날짜", "Date")}</option>
                                    <option value="date-range">{tx("기간", "Date range")}</option>
                                    <option value="number">{tx("숫자", "Number")}</option>
                                </select>
                            </div>

                            <div className={cx("cellValue")}>
                                {renderEditor(label)}
                            </div>

                            <div className={cx("cellDesc")}>
                                <input
                                    type="text"
                                    value={label.description ?? ""}
                                    placeholder={tx("설명을 입력하세요", "Enter description")}
                                    onChange={(e) => {
                                        if (onChangeDescription) {
                                            onChangeDescription(label.name, e.target.value);
                                        } else {
                                            // fallback: use onChange with synthetic key
                                            onChange(`${label.name}__desc`, e.target.value);
                                        }
                                    }}
                                    className={cx("descInput")}
                                />
                            </div>

                            {isReserved(label.name) ? (
                                <div />
                            ) : (
                                <button
                                    type="button"
                                    className={cx("cellDelete")}
                                    aria-label={tx("삭제", "Delete")}
                                    onClick={() => {
                                        if (onDelete) onDelete(label.name);
                                    }}
                                >
                                    <span className={cx("deleteIcon")} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>

    );
};

export type { LabelItem };
export default Labels;
