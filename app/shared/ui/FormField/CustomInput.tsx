import { Description, Field, Input, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import type { ReactNode } from 'react';
import styles from './CustomInput.module.scss';

type CustomInputProps = {
    name: string;
    label?: string;
    type?: string;
    description?: ReactNode;
    placeholder?: string;
    variableType?: string;
    step?: string;
    defaultValue?: string | number | readonly string[];
    value?: string;
    onChange?: (value: string) => void;
    layout?: 'row' | 'column';
    disabled?: boolean;
};

const getInputPropsFromVariableType = (variableType: string) => {
    switch (variableType) {
        case 'datetime':
            return { type: 'date' };
        case 'date':
            return { type: 'date' };
        case 'number':
            return { type: 'number', step: '1' };
        case 'text':
        default:
            return { type: 'text' };
    }
};

const cx = classNames.bind(styles);
const CustomInput = ({
    name,
    type = 'text',
    variableType,
    label,
    description,
    placeholder,
    value,
    defaultValue,
    disabled,
    layout = 'row',
    onChange,
}: CustomInputProps) => {
    // variableType이 있으면 우선 사용, 없으면 type을 variableType처럼 처리
    const finalInputProps = variableType ? getInputPropsFromVariableType(variableType) : { type };

    console.log('label:', label, 'value:', value, 'type:', type, 'defaultValue:', defaultValue);

    return (
        <Field className={cx('field', layout)}>
            <Label className={cx('group_title')} htmlFor={name}>
                {label}
            </Label>
            {description && <Description className={cx('input_key')}>{description}</Description>}
            <Input
                value={value}
                defaultValue={defaultValue}
                name={name}
                className={cx('input')}
                placeholder={placeholder}
                onChange={onChange ? e => onChange(e.target.value) : undefined}
                type={finalInputProps.type}
                step={finalInputProps.step}
                disabled={disabled}
            />
        </Field>
    );
};

export default CustomInput;
