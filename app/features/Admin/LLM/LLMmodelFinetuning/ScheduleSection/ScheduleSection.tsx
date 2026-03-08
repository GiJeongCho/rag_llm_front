import classNames from 'classnames/bind';
import React, { useEffect, useState } from 'react';
import styles from './ScheduleSection.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type ScheduleSectionProps = {
    startNow: boolean;
    startAt: string;
    onStartNowChange: (value: boolean) => void;
    onStartAtChange: (value: string) => void;
    onLaunchNow?: () => void;
    onLaunchSchedule?: () => void;
    progressPercent?: number;
    statusText?: string;
    active?: boolean;
};

const ScheduleSection = ({
    startNow,
    startAt,
    onStartNowChange,
    onStartAtChange,
    onLaunchNow,
    onLaunchSchedule,
    progressPercent,
    statusText,
    active,
}: ScheduleSectionProps) => {
    const { tx } = useI18n();
    const [date, setDate] = useState('');
    const [time, setTime] = useState('20시');
    const [minute, setMinute] = useState('00');

    // 데모 타이머 제거: API 진행률만 반영

    // startNow가 true면 예약 시작을 비움
    useEffect(() => {
        if (startNow) {
            setDate('');
            onStartAtChange('');
        }
    }, [startNow, onStartAtChange]);

    const toIsoString = (d: string, t: string, m: string) => {
        if (!d) return '';
        const hourDigits = t.replace(/[^0-9]/g, '');
        let hh = parseInt(hourDigits || '0', 10);
        if (hh === 24) hh = 0;
        let mm = parseInt(m.replace(/[^0-9]/g, ''), 10);
        if (isNaN(mm) || mm < 0) mm = 0;
        if (mm > 59) mm = 59;
        const hhStr = String(hh).padStart(2, '0');
        const mmStr = String(mm).padStart(2, '0');
        return `${d}T${hhStr}:${mmStr}:00`;
    };

    const handleDateChange = (value: string) => {
        setDate(value);
        if (!startNow) {
            const iso = toIsoString(value, time, minute);
            onStartAtChange(iso);
        }
    };

    const handleTimeChange = (value: string) => {
        setTime(value);
        if (!startNow) {
            const iso = toIsoString(date, value, minute);
            onStartAtChange(iso);
        }
    };

    const shownProgress = typeof progressPercent === 'number' ? Math.max(0, Math.min(100, progressPercent)) : 0;
    const shownStatus = statusText || '';
    const lowerStatus = shownStatus.toLowerCase();
    const isDone =
        lowerStatus.includes('done') ||
        lowerStatus.includes('finished') ||
        lowerStatus.includes('complete') ||
        lowerStatus.includes('success') ||
        shownProgress >= 100;

    return (
        <section className={cx('section')} aria-labelledby="schedule-title">
            <div className={cx('wrap')}>
                <h2 id="schedule-title" className={cx('title')}>
                    {tx('파인튜닝 예약', 'Schedule fine-tuning')}
                </h2>
                <div className={cx('grid2')}>
                    <div className={cx('field')}>
                        <label className={cx('label')}>{tx('날짜', 'Date')}</label>
                        <input className={cx('input')} type="date" value={date} onChange={e => handleDateChange(e.target.value)} />
                    </div>
                    <div></div>
                    <div className={cx('field')}>
                        <label className={cx('label')}>{tx('시간', 'Hour')}</label>
                        <select className={cx('select')} value={time} onChange={e => handleTimeChange(e.target.value)}>
                            <option>1시</option>
                            <option>2시</option>
                            <option>3시</option>
                            <option>4시</option>
                            <option>5시</option>
                            <option>6시</option>
                            <option>7시</option>
                            <option>8시</option>
                            <option>9시</option>
                            <option>10시</option>
                            <option>11시</option>
                            <option>12시</option>
                            <option>13시</option>
                            <option>14시</option>
                            <option>15시</option>
                            <option>16시</option>
                            <option>17시</option>
                            <option>18시</option>
                            <option>19시</option>
                            <option>20시</option>
                            <option>21시</option>
                            <option>22시</option>
                            <option>23시</option>
                            <option>24시</option>
                        </select>
                    </div>
                    <div className={cx('field')}>
                        <label className={cx('label')}>{tx('분', 'Minute')}</label>
                        <input
                            className={cx('input')}
                            type="number"
                            min={0}
                            max={59}
                            value={minute}
                            placeholder={tx('0~59', '0~59')}
                            onChange={e => {
                                const v = e.target.value;
                                setMinute(v);
                                if (!startNow) {
                                    const iso = toIsoString(date, time, v);
                                    onStartAtChange(iso);
                                }
                            }}
                        />
                    </div>
                </div>
                <div className={cx('actions')}>
                    <button
                        className={cx('btn', 'secondary')}
                        type="button"
                        disabled={!!active}
                        onClick={() => {
                            onStartNowChange(false);
                            const iso = toIsoString(date, time, minute);
                            onStartAtChange(iso);
                            if (onLaunchSchedule) onLaunchSchedule();
                        }}>
                        {active ? tx('진행 중...', 'In progress...') : tx('파인튜닝 예약', 'Schedule fine-tuning')}
                    </button>
                    <button
                        className={cx('btn')}
                        type="button"
                        disabled={!!active}
                        onClick={() => {
                            onStartNowChange(true);
                            setDate('');
                            onStartAtChange('');
                            if (onLaunchNow) onLaunchNow();
                        }}>
                        {active ? tx('진행 중...', 'In progress...') : tx('파인튜닝 즉시 시작', 'Start fine-tuning now')}
                    </button>
                </div>
                {isDone && <div className={cx('progress-done')}>{tx('파인튜닝 완료', 'Fine-tuning completed')}</div>}
            </div>
            <div className={cx('progress-container')}>
                <span className={cx('progress-title')}>{shownStatus}</span>

                <div className={cx('progressbar')}>
                    {active ? (
                        typeof progressPercent === 'number' ? (
                            <>
                                <div className={cx('progress-fill')} style={{ width: `${shownProgress}%` }} />
                                <span className={cx('progress-text')} style={{ left: `${shownProgress}%` }}>
                                    {shownProgress}%
                                </span>
                            </>
                        ) : (
                            <div className={cx('progress-fill', 'indeterminate')} />
                        )
                    ) : null}
                </div>

                {/* 시간 표시 제거: API 기반 진행률만 표시 */}
            </div>
        </section>
    );
};

export default React.memo(ScheduleSection);
