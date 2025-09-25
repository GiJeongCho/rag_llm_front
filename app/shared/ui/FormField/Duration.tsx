import { Field, Input, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import styles from './Duration.module.scss';

type DurationProps = {
    startDateKey: string;
    endDateKey: string;
    startDateValue?: string;
    endDateValue?: string;
    startDatePlaceholder?: string;
    endDatePlaceholder?: string;
    onChange?: (value: string) => void;
    label?: string;
    className?: string;
};

const cx = classNames.bind(styles);

const Duration = ({
    startDateKey,
    endDateKey,
    startDateValue = '',
    endDateValue = '',
    startDatePlaceholder = '시작일을 선택하세요',
    endDatePlaceholder = '종료일을 선택하세요',
    onChange,
    label = '일정 기간',
    className,
}: DurationProps) => {
    return (
        <Field className={cx('duration', className)}>
            <Label className={cx('duration_label')}>{label}</Label>
            <div className={cx('duration_inputs')}>
                <Input
                    name={startDateKey}
                    className={cx('input')}
                    onChange={onChange ? e => onChange(e.target.value) : undefined}
                    type="date"
                />
                <span className={cx('duration_separator')}>~</span>

                <Input
                    name={endDateKey}
                    className={cx('input')}
                    onChange={onChange ? e => onChange(e.target.value) : undefined}
                    type="date"
                />
            </div>
        </Field>
    );
};

export default Duration;
