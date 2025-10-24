import { Description, Field, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import { type KeyboardEvent } from 'react';
import styles from './CustomNumberStepper.module.scss';

const cx = classNames.bind(styles);

type CustomNumberStepperProps = {
    name: string;
    label?: string;
    description?: string;
    value: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    layout?: 'row' | 'column';
    // 특정 값에 대한 설명 표시
    valueDescriptions?: Record<number, string>;
    // 소수점 자릿수 (표시용)
    decimalPlaces?: number;
};

const CustomNumberStepper = ({
    name,
    label,
    description,
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    layout = 'row',
    valueDescriptions,
    decimalPlaces = step < 1 ? 1 : 0,
}: CustomNumberStepperProps) => {
    const handleIncrement = () => {
        if (disabled) return;
        const newValue = Math.min(value + step, max);
        onChange?.(Number(newValue.toFixed(decimalPlaces)));
    };

    const handleDecrement = () => {
        if (disabled) return;
        const newValue = Math.max(value - step, min);
        onChange?.(Number(newValue.toFixed(decimalPlaces)));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (disabled) return;
        const newValue = parseFloat(e.target.value);
        if (isNaN(newValue)) return;

        const clampedValue = Math.max(min, Math.min(max, newValue));
        onChange?.(Number(clampedValue.toFixed(decimalPlaces)));
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            handleIncrement();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            handleDecrement();
        }
    };

    // 현재 값에 대한 설명 찾기
    const currentDescription = valueDescriptions?.[value];

    return (
        <Field className={cx('field', layout)} disabled={disabled}>
            {label && (
                <Label className={cx('field_label')} htmlFor={name}>
                    {label}
                </Label>
            )}
            {description && <Description className={cx('field_description')}>{description}</Description>}

            <div className={cx('stepper_container')}>
                <div className={cx('stepper_input_container')}>
                    <input
                        id={name}
                        name={name}
                        type="number"
                        className={cx('stepper_input')}
                        value={value ?? 0}
                        min={min}
                        max={max}
                        step={step}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        disabled={disabled}
                        readOnly
                    />
                    {currentDescription && <div className={cx('value_description')}>{currentDescription}</div>}
                </div>
                <div className={cx('stepper_buttons')}>
                    <button
                        type="button"
                        className={cx('stepper_button', 'up')}
                        onClick={handleIncrement}
                        disabled={disabled || value >= max}
                        aria-label="증가">
                        <img src="/icon-up.svg" alt="증가" />
                    </button>
                    <button
                        type="button"
                        className={cx('stepper_button', 'down')}
                        onClick={handleDecrement}
                        disabled={disabled || value <= min}
                        aria-label="감소">
                        <img src="/icon-down.svg" alt="감소" />
                    </button>
                </div>
            </div>
        </Field>
    );
};

export default CustomNumberStepper;
