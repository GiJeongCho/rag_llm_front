import { Field, Label, Textarea } from '@headlessui/react';
import classNames from 'classnames/bind';
import styles from './CustomTextArea.module.scss';
const cx = classNames.bind(styles);

type CustomTextAreaProps = {
    value?: string;
    onChange?: (value: string) => void;
    className?: string;
    name?: string;
    label?: string;
    placeholder?: string | undefined;
    disabled?: boolean;
};

// 2. 시스템 프롬프트 섹션 컴포넌트
const CustomTextArea = ({ value, onChange, className, name, label, placeholder, disabled }: CustomTextAreaProps) => {
    return (
        <Field className={cx('group', className)}>
            <Label className={cx('group_title')} htmlFor={name}>
                {label}
            </Label>
            <Textarea
                className={cx('textarea')}
                name={name}
                value={value}
                rows={6}
                placeholder={placeholder}
                onChange={onChange ? e => onChange(e.target.value) : undefined}
                disabled={disabled}
            />
        </Field>
    );
};

export default CustomTextArea;
