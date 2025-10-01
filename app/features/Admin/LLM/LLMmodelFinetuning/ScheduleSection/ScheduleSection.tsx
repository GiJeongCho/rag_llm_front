import classNames from "classnames/bind";
import styles from "./ScheduleSection.module.scss";
import { useEffect, useState } from "react";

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

const ScheduleSection = ({ startNow, startAt, onStartNowChange, onStartAtChange, onLaunchNow, onLaunchSchedule, progressPercent, statusText, active }: ScheduleSectionProps) => {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("오후 8:00");
  const [minute, setMinute] = useState("00");

  // 데모 타이머 제거: API 진행률만 반영

  // startNow가 true면 예약 시작을 비움
  useEffect(() => {
    if (startNow) {
      setDate("");
      onStartAtChange("");
    }
  }, [startNow, onStartAtChange]);

  const handleDateChange = (value: string) => {
    setDate(value);
    if (!startNow) {
      onStartAtChange(value);
    }
  };

  const handleTimeChange = (value: string) => {
    setTime(value);
    if (!startNow) {
      // 필요 시 날짜+시간을 조합하도록 확장 가능
      onStartAtChange(date);
    }
  };

    const shownProgress = typeof progressPercent === "number"
        ? Math.max(0, Math.min(100, progressPercent))
        : 0;
    const shownStatus = statusText || "";
    const lowerStatus = shownStatus.toLowerCase();
    const isDone = lowerStatus.includes("done") || lowerStatus.includes("finished") || lowerStatus.includes("complete") || lowerStatus.includes("success") || shownProgress >= 100;

    return (
    <section className={cx("section")} aria-labelledby="schedule-title">
      <div className={cx("wrap")}>
        <h2 id="schedule-title" className={cx("title")}>
          파인튜닝 예약
        </h2>
        <div className={cx("grid2")}>
          <div className={cx("field")}>
            <label className={cx("label")}>날짜</label>
            <input className={cx("input")} type="date" value={date} onChange={(e) => handleDateChange(e.target.value)} />
          </div>
          <div>
            
          </div>
          <div className={cx("field")}>
            <label className={cx("label")}>시간</label>
            <select className={cx("select")} value={time} onChange={(e) => handleTimeChange(e.target.value)}>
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
          <div className={cx("field")}>
            <label className={cx("label")}>분</label>
            <select className={cx("select")} value={minute} onChange={(e) => setMinute(e.target.value)}>
              <option>00분</option>
              <option>10분</option>
              <option>20분</option>
              <option>30분</option>
              <option>40분</option>
              <option>50분</option>
            </select>
          </div>
        </div>
        <div className={cx("actions")}>
                    <button
                        className={cx("btn", "secondary")}
                        type="button"
                        disabled={!!active}
                        onClick={() => {
                            onStartNowChange(false);
                            onStartAtChange(date);
                            if (onLaunchSchedule) onLaunchSchedule();
                        }}
                    >
                        {active ? "진행 중..." : "파인튜닝 예약"}
                    </button>
                    <button
                        className={cx("btn")}
                        type="button"
                        disabled={!!active}
                        onClick={() => {
                            onStartNowChange(true);
                            setDate("");
                            onStartAtChange("");
                            if (onLaunchNow) onLaunchNow();
                        }}
                    >
                        {active ? "진행 중..." : "파인튜닝 즉시 시작"}
                    </button>
        </div>
        {isDone && (
          <div className={cx("progress-done")}>
            파인튜닝 완료
          </div>
        )}
      </div>
      <div className={cx("progress-container")}>
                <span className={cx("progress-title")}>{shownStatus}</span>

        <div className={cx("progressbar")}> 
          {active ? (
            typeof progressPercent === "number" ? (
            <>
              <div className={cx("progress-fill")} style={{ width: `${shownProgress}%` }} />
              <span className={cx("progress-text")} style={{ left: `${shownProgress}%` }}>
                {shownProgress}%
              </span>
            </>
            ) : (
              <div className={cx("progress-fill", "indeterminate")} />
            )
          ) : null}
        </div>

        {/* 시간 표시 제거: API 기반 진행률만 표시 */}
      </div>
    </section>
  );
};

export default ScheduleSection;


