import { Description, Field, Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import classNames from 'classnames/bind';
import { type ReactElement, type ReactNode } from 'react';
import styles from './CustomListbox.module.scss';

const cx = classNames.bind(styles);

export type ListboxOptionType<T = any> = {
    value: T;
    label: string;
    description?: string;
    icon?: ReactNode;
    iconUrl?: string;
    disabled?: boolean;
};

type CustomListboxProps<T> = {
    name: string;
    label?: string;
    description?: string;
    options: ListboxOptionType<T>[];
    value: T;
    onChange?: (value: T) => void;
    disabled?: boolean;
    layout?: 'row' | 'column';
    placeholder?: string;
    labelWeight?: 'normal' | 'semibold' | 'bold';
    // 렌더링 커스터마이징
    renderButton?: (selected: ListboxOptionType<T> | null) => ReactNode;
    renderOption?: (option: ListboxOptionType<T>, selected: boolean, focus: boolean) => ReactElement;
};

const CustomListbox = <T,>({
    name,
    label,
    description,
    options,
    value,
    onChange,
    disabled,
    layout = 'row',
    placeholder = '선택하세요',
    labelWeight = 'semibold',
    renderButton,
    renderOption,
}: CustomListboxProps<T>) => {
    const selectedOption = options.find(opt => opt.value === value) ?? null;

    const handleChange = (option: ListboxOptionType<T> | null) => {
        if (option) {
            onChange?.(option.value);
        }
    };

    // 기본 버튼 렌더링
    const defaultRenderButton = (selected: ListboxOptionType<T> | null) => (
        <>
            <div className={cx('selected_container')}>
                <div className={cx('selected_content')}>
                    {(selected?.icon || selected?.iconUrl) && (
                        <span className={cx('icon')}>
                            {selected.icon ? selected.icon : selected.iconUrl ? <img src={selected.iconUrl} alt={selected.label} /> : null}
                        </span>
                    )}
                    <div className={cx('text_content')}>
                        <span className={cx('label_text', labelWeight)}>{selected?.label || placeholder}</span>
                        {selected?.description && <span className={cx('description_text')}>{selected.description}</span>}
                    </div>
                </div>
                <img src="/icon-down.svg" alt="dropdown" className={cx('chevron')} />
            </div>
        </>
    );

    // 기본 옵션 렌더링 - ReactElement 반환 보장
    const defaultRenderOption = (option: ListboxOptionType<T>, selected: boolean, focus: boolean): ReactElement => {
        return (
            <div className={cx('option_container', { selected, focus })}>
                <div className={cx('option_content')}>
                    {(option.icon || option.iconUrl) && (
                        <span className={cx('icon')}>
                            {option.icon ? option.icon : option.iconUrl ? <img src={option.iconUrl} alt={option.label} /> : null}
                        </span>
                    )}
                    <div className={cx('text_content')}>
                        <span className={cx('label_text', labelWeight)}>{option.label}</span>
                        {option.description && <span className={cx('description_text')}>{option.description}</span>}
                    </div>
                </div>
                {selected && <img src="/choice.svg" alt="selected" className={cx('check_icon')} />}
            </div>
        );
    };

    return (
        <Field className={cx('field', layout)} disabled={disabled}>
            {label && (
                <Label className={cx('field_label')} htmlFor={name}>
                    {label}
                </Label>
            )}
            {description && <Description className={cx('field_description')}>{description}</Description>}

            <Listbox value={selectedOption} onChange={handleChange} disabled={disabled} by={(a, b) => a?.value === b?.value}>
                <ListboxButton className={cx('listbox_button')}>
                    {renderButton ? renderButton(selectedOption) : defaultRenderButton(selectedOption)}
                </ListboxButton>

                <ListboxOptions anchor="bottom start" className={cx('listbox_options')}>
                    {options.map((option, index) => (
                        <ListboxOption key={index} value={option} disabled={option.disabled} className={cx('listbox_option')}>
                            {({ selected, focus }) => {
                                if (renderOption) {
                                    return renderOption(option, selected, focus);
                                }
                                return defaultRenderOption(option, selected, focus);
                            }}
                        </ListboxOption>
                    ))}
                </ListboxOptions>
            </Listbox>
        </Field>
    );
};

export default CustomListbox;
