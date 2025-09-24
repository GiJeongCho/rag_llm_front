import { Description, Field, Input, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import type { ReactNode } from 'react';
import styles from './CustomInput.module.scss';

type CustomInputProps = {
    name: string;
    type?: string;
    label?: string;
    description?: ReactNode;
    placeholder?: string;
    defaultValue?: string | number | readonly string[];
    value?: string;
    onChange?: (value: string) => void;
    layout?: 'row' | 'column';
};

const cx = classNames.bind(styles);
//TODO 정의한 Props는 매우 한정적인 props를 사용함. 필요에 따라 onChange 등 여러 props를 추가해야할 수 있음.
const CustomInput = ({ name, type = 'text', label, description, placeholder, defaultValue, layout = 'row' }: CustomInputProps) => {
    return (
        <Field className={cx('field', layout)}>
            <Label className={cx('group_title')} htmlFor={name}>
                {label}
            </Label>
            {description && <Description className={cx('input_key')}>{description}</Description>}
            <Input defaultValue={defaultValue} name={name} className={cx('input')} type={type} placeholder={placeholder} />
        </Field>
    );
};

export default CustomInput;
