import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./SelectModel.module.scss";
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  ComboboxButton,
} from "@headlessui/react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid";

const cx = classNames.bind(styles);

export type SelectProps<T> = {
  options: T[];
  value: T;
  onChange: (value: T | null) => void;
  getLabel: (item: T) => string;
  getKey: (item: T) => string | number;
  className?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
};

function SelectModel<T>({
  options,
  value,
  onChange,
  getLabel,
  getKey,
  className,
  size = "sm",
  ariaLabel = "Select",
}: SelectProps<T>) {
  const [query, setQuery] = useState("");

  const filtered =
    query === ""
      ? options
      : options.filter((opt) =>
          getLabel(opt).toLowerCase().includes(query.toLowerCase())
        );

  return (
    <div className={cx("select", size, className)}>
      <Combobox value={value} onChange={onChange} onClose={() => setQuery("")}>
        {() => (
          <div className={cx("root")}>
            <div className={cx("control")}>
              <ComboboxInput
                className={cx("input")}
                aria-label={ariaLabel}
                displayValue={(item: T) => getLabel(item)}
                onChange={(e) => setQuery(e.target.value)}
              />
              <ComboboxButton className={cx("button")} aria-label="열기/닫기">
                <ChevronDownIcon className={cx("chevron")} />
              </ComboboxButton>
            </div>

            <ComboboxOptions className={cx("options")}>
              {filtered.map((opt) => (
                <ComboboxOption
                  key={getKey(opt)}
                  value={opt}
                  className={cx("option")}
                >
                  <CheckIcon className={cx("check")} />
                  <div className={cx("option_label")}>{getLabel(opt)}</div>
                </ComboboxOption>
              ))}
            </ComboboxOptions>
          </div>
        )}
      </Combobox>
    </div>
  );
}

export default SelectModel;
