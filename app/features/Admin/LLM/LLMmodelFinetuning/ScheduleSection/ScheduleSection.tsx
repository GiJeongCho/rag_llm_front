import classNames from "classnames/bind";
import styles from "./ScheduleSection.module.scss";
import { useEffect, useState } from "react";

const cx = classNames.bind(styles);

const ScheduleSection = () => {
    const [date, setDate] = useState("");
    const [time, setTime] = useState("오후 8:00");

    //프로그레스 바
    const [progress, setProgress] = useState(0);
    const totalTime = 30; //예시(진행시간)
    const [timeLeft, setTimeLeft] = useState(totalTime);

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(timer);
                    return 100;
                }
                return prev + 1;
            });
        }, (totalTime * 1000) / 100); // 전체 시간 동안 100% 채워지도록 조정

        const countdown = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(countdown);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            clearInterval(timer);
            clearInterval(countdown);
        };
    }, []);

    return (
        <section className={cx("section")} aria-labelledby="schedule-title">
            <div className={cx("wrap")}>
                <h2 id="schedule-title" className={cx("title")}>
                    파인튜닝 예약
                </h2>
                <div className={cx("grid2")}>
                    <div className={cx("field")}>
                        <label className={cx("label")}>날짜</label>
                        <input className={cx("input")} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                    <div className={cx("field")}>
                        <label className={cx("label")}>시간</label>
                        <select className={cx("select")} value={time} onChange={(e) => setTime(e.target.value)}>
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
                </div>
                <div className={cx("actions")}>
                    <button className={cx("btn", "secondary")} type="button">파인튜닝 예약</button>
                    <button className={cx("btn")} type="button">파인튜닝 즉시 시작</button>
                </div>
            </div>
            <div className={cx("progress-container")}>
                <span className={cx("progress-title")}>Updating...</span>

                <div className={cx("progressbar")}>
                    <div className={cx("progress-fill")} style={{ width: `${progress}%` }} />
                    <span className={cx("progress-text")} style={{ left: `${progress}%` }}>
                        {progress}%
                    </span>
                </div>

                <span className={cx("progress-time")}>
                    {timeLeft} sec left
                </span>
            </div>
        </section>
    );
};

export default ScheduleSection;


