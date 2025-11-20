import { Combobox, ComboboxButton, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { CheckIcon, ChevronDownIcon } from '@heroicons/react/20/solid';
import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import styles from './SelectModel.module.scss';
const cx = classNames.bind(styles);

export type SelectProps<T> = {
    options: T[];
    value: T | null;
    onChange: (value: T) => void;
    getLabel: (item: T) => string;
    getKey: (item: T) => string | number;
    className?: string;
    buttonClassName?: string;
    optionsClassName?: string;
    size?: 'sm' | 'md' | 'lg';
    ariaLabel?: string;
    disabled?: boolean;
    loading?: boolean;
    loadingElement?: ReactNode;
    placeholder?: string;
    customCaret?: ReactNode;
};

function SelectModel<T>({
    options,
    value,
    onChange,
    getLabel,
    getKey,
    className,
    buttonClassName,
    optionsClassName,
    size = 'sm',
    ariaLabel = 'Select',
    disabled = false,
    loading = false,
    loadingElement,
    placeholder = '모델 선택',
    customCaret,
}: SelectProps<T>) {
    const getDisplayText = () => {
        if (loading && loadingElement) {
            return loadingElement;
        }
        if (!value) {
            return placeholder;
        }
        return getLabel(value);
    };

    // onChange 핸들러를 명확하게 처리
    const handleChange = (newValue: T | null) => {
        if (newValue) {
            onChange(newValue);
        }
    };

    return (
        <div className={cx('select', size, className)}>
            <Combobox value={value ?? null} onChange={handleChange} disabled={disabled}>
                <div className={cx('root')}>
                    <ComboboxButton className={cx('button', buttonClassName)} aria-label={ariaLabel}>
                        <span className={cx('selected_text')}>{getDisplayText()}</span>
                        {customCaret || <ChevronDownIcon className={cx('chevron')} />}
                    </ComboboxButton>

                    <ComboboxOptions className={cx('options', optionsClassName)}>
                        {options.map(opt => (
                            <ComboboxOption key={getKey(opt)} value={opt} className={cx('option')}>
                                <div className={cx('option_label')}>{getLabel(opt)}</div>
                                <CheckIcon className={cx('check')} />
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                </div>
            </Combobox>
        </div>
    );
}

export default SelectModel;

/*
<SelectModel<ModelOption>
    options={models}
    value={selectedModel}
    onChange={v => setSelectedModel(v ?? models[0])}
    getLabel={m => m.name}
    getKey={m => m.id}
    size="sm"
    ariaLabel="Model"
/>
*/
