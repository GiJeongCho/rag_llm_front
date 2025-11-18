import styles from './TopKSelector.module.scss';
import classNames from 'classnames/bind';
const cx = classNames.bind(styles);

interface TopKSelectorProps {
    value: number;
    onChange: (value: number) => void;
        minValue?: number;
    isInvalid?: boolean;
    invalidText?: string;
}

const TopKSelector = ({ value, onChange, minValue, isInvalid, invalidText }: TopKSelectorProps) => {
    let min = 5;
    if (typeof minValue === 'number') {
        if (minValue > min) {
            min = minValue;
        }
    }

    return (
        <div className={cx('section')}>
            <label htmlFor="retrieverTopK" className={cx('label')}>
            retrieverTopK
            </label>
            <p>1차 검색에서 가져오는 문서 수</p>
            <input
                id="topk"
                type="number"
                min={min}
                max={15}
                value={value}
                onChange={e => onChange(Number(e.target.value))}
                className={cx('input')}
                aria-invalid={!!isInvalid}
                aria-describedby="topk-helper"
            />
            {isInvalid && (
                <p id="topk-helper" className={cx('helper')}>
                    {invalidText || 'rerankTopN보다 크거나 같아야 합니다.'}
                </p>
            )}
        </div>
    );
};

export default TopKSelector;
