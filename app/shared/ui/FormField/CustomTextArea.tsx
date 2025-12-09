import { Field, Label, Textarea } from '@headlessui/react';
import classNames from 'classnames/bind';
import { useEffect, useRef } from 'react';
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
    minHeight?: string; // 최소 높이 (예: '7rem')
    maxHeight?: string; // 최대 높이 (예: '30rem')
    autoResize?: boolean; // 자동 높이 조절 활성화
};

// 2. 시스템 프롬프트 섹션 컴포넌트
const CustomTextArea = ({
    value,
    onChange,
    className,
    name,
    label,
    placeholder,
    disabled,
    minHeight = '7rem',
    maxHeight = '15rem',
    autoResize = true,
}: CustomTextAreaProps) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // 자동 높이 조절
    useEffect(() => {
        if (!autoResize || !textareaRef.current) return;

        const textarea = textareaRef.current;

        // 높이를 초기화하고 scrollHeight를 측정
        textarea.style.height = minHeight;
        const scrollHeight = textarea.scrollHeight;

        // scrollHeight가 max-height를 넘지 않도록
        const maxHeightPx = parseFloat(maxHeight) * 16; // rem을 px로 변환 (1rem = 16px)
        const newHeight = Math.min(scrollHeight, maxHeightPx);

        textarea.style.height = `${newHeight}px`;
    }, [value, autoResize, minHeight, maxHeight]);

    // value가 undefined면 uncontrolled, 아니면 controlled
    const isControlled = value !== undefined;

    return (
        <Field className={cx('group', className)}>
            <Label className={cx('group_title')} htmlFor={name}>
                {label}
            </Label>
            <Textarea
                ref={textareaRef}
                className={cx('textarea', { auto_resize: autoResize })}
                name={name}
                {...(isControlled ? { value } : {})}
                placeholder={placeholder}
                onChange={onChange ? e => onChange(e.target.value) : undefined}
                disabled={disabled}
            />
        </Field>
    );
};

export default CustomTextArea;
