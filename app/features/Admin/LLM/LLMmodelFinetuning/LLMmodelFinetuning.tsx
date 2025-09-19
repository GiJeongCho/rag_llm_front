import classNames from "classnames/bind";
import styles from "./LLMmodelFinetuning.module.scss";
import TaskSection from "./TaskSection/TaskSection";
import LearningParamsSection from "./LearningParamsSection/LearningParamsSection";
import DatasetUploadSection from "./DatasetUploadSection/DatasetUploadSection";
import FinetuningParamsSection from "./FinetuningParamsSection/FinetuningParamsSection";
import ScheduleSection from "./ScheduleSection/ScheduleSection";


const cx = classNames.bind(styles);

const LLMmodelFinetuning = () => {
    return (
        <div className={cx("container")}>
            <h1 className={cx("title")}>LLM 모델 파인튜닝</h1>

            <div className={cx("flex")}>
                <div className={cx("left")}>
                    <TaskSection />
                    <LearningParamsSection />
                    <DatasetUploadSection />
                </div>
                <div className={cx("right")}>
                    <div className={cx("finetuning_param")} >
                        <FinetuningParamsSection />
                    </div>
                    <div className={cx("finetuning_schedule")} >
                        <ScheduleSection />
                    </div>

                </div>

            </div>
        </div>

    );
}

export default LLMmodelFinetuning;

