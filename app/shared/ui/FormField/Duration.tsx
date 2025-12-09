import { Field, Input, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import styles from './Duration.module.scss';
import useI18n from '~/shared/hooks/useI18n';

type DurationProps = {
    onChange?: (value: string) => void;
    label?: string;
    className?: string;
};

const cx = classNames.bind(styles);

const Duration = ({ onChange, label = '일정 기간', className }: DurationProps) => {
    const { tx } = useI18n();

    
    return (
        <Field className={cx('duration', className)}>
            <Label className={cx('duration_label')}>{tx(label, 'Duration')}</Label>
            <div className={cx('duration_inputs')}>
                <Input className={cx('input')} onChange={onChange ? e => onChange(e.target.value) : undefined} type="date" />
                <span className={cx('duration_separator')}>~</span>

                <Input className={cx('input')} onChange={onChange ? e => onChange(e.target.value) : undefined} type="date" />
            </div>
        </Field>
    );
};

export default Duration;
