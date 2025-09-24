import classNames from "classnames/bind";
import styles from "./LLMmodelFinetuning.module.scss";
import TaskSection from "./TaskSection/TaskSection";
import LearningParamsSection from "./LearningParamsSection/LearningParamsSection";
import DatasetUploadSection from "./DatasetUploadSection/DatasetUploadSection";
import FinetuningParamsSection from "./FinetuningParamsSection/FinetuningParamsSection";
import ScheduleSection from "./ScheduleSection/ScheduleSection";
import { useState } from "react";
import { useLaunchFineTuningMutation } from "../hooks/useLaunchFineTuningMutation";
import { useFineTuningStatusQuery } from "../hooks/useFineTuningStatusQuery";
import type { FineTuneRequestType } from "~/api";


const cx = classNames.bind(styles);

const LLMmodelFinetuning = () => {
    const [startNow, setStartNow] = useState(false);
    const [startAt, setStartAt] = useState<string>("");
    const [jobId, setJobId] = useState<string>("");
    const [category, setCategory] = useState<string>("qa");
    const [subcategory, setSubcategory] = useState<string>("");
    const [baseModelName, setBaseModelName] = useState<string>("");
    const [saveModelName, setSaveModelName] = useState<string>("");
    const [systemPrompt, setSystemPrompt] = useState<string>("You are a helpful assistant.");
    const [trainSetFile, setTrainSetFile] = useState<string>("");
    const [trainSetBinary, setTrainSetBinary] = useState<File | null>(null);
    const [launching, setLaunching] = useState<boolean>(false);

    const launchMutation = useLaunchFineTuningMutation();
    const statusQuery = useFineTuningStatusQuery(jobId || undefined, category);
    const [finetune, setFinetune] = useState<{ batchSize: number; epochs: number; learningRate: number; overfittingPrevention: boolean; tuningType: string; quantizationBits?: number | null }>({ batchSize: 4, epochs: 3, learningRate: 0.0002, overfittingPrevention: true, tuningType: "QLORA", quantizationBits: 8 });

    const handleLaunch = async (isImmediate: boolean) => {
        try {
            setLaunching(true);

            if (!baseModelName || !saveModelName) {
                alert("모델 이름을 입력하세요.");
                return;
            }

            setStartNow(isImmediate);
            if (isImmediate) {
                setStartAt("");
            }

            const request: FineTuneRequestType = {
                category,
                subcategory: subcategory || undefined,
                baseModelName: baseModelName.trim(),
                saveModelName: saveModelName.trim(),
                systemPrompt: (systemPrompt || "You are a helpful assistant.").trim(),
                batchSize: finetune.batchSize,
                epochs: finetune.epochs,
                learningRate: finetune.learningRate,
                overfittingPrevention: finetune.overfittingPrevention,
                gradientAccumulationSteps: 8,
                quantizationBits: finetune.tuningType === "QLORA" ? Number(finetune.quantizationBits) : null,
                tuningType: finetune.tuningType,
                trainSetFile: trainSetFile.trim(),
            } as unknown as FineTuneRequestType;

            console.log("Fine-tune request:", JSON.stringify(request, null, 2));

            const res = await launchMutation.mutateAsync({ data: request, category, trainSetFile: trainSetBinary, startNow: isImmediate, startAt: isImmediate ? "" : startAt });
            const nextJobId = String((res as any)?.jobId || "");
            if (nextJobId) {
                setJobId(nextJobId);
            }
            setLaunching(false);
        } catch (e) {
            console.error(e);
            setLaunching(false);
        }
    };

    return (
        <div className={cx("container")}>
            <h1 className={cx("title")}>LLM 모델 파인튜닝</h1>

            <div className={cx("flex")}>
                <div className={cx("left")}>
                    <TaskSection onChange={(v) => { setCategory(v.task); setSubcategory(v.subTask); }} />
                    <LearningParamsSection onChange={(v) => {
                        setBaseModelName(v.baseModelName);
                        setSaveModelName(v.saveModelName);
                        setSystemPrompt(v.systemPrompt);
                    }} />
                    <DatasetUploadSection onSelectTrainFile={(f) => setTrainSetBinary(f)} />
                </div>
                <div className={cx("right")}>
                    <div className={cx("finetuning_param")} >
                        <FinetuningParamsSection onChange={(v) => setFinetune(v)} />
                    </div>
                    <div className={cx("finetuning_schedule")} >
                        <ScheduleSection 
                            startNow={startNow}
                            startAt={startAt}
                            onStartNowChange={(value) => {
                                setStartNow(value);
                                if (value) {
                                    // 즉시 실행이면 예약 시작을 비움
                                    setStartAt("");
                                }
                            }}
                            onStartAtChange={(value) => {
                                setStartAt(value);
                            }}
                            onLaunchNow={() => handleLaunch(true)}
                            onLaunchSchedule={() => handleLaunch(false)}
                            active={(() => {
                                const s = String(statusQuery.data?.status || "").toLowerCase();
                                const p = typeof statusQuery.data?.progress === "number" ? statusQuery.data?.progress : undefined;
                                const isDone = ["done","finished","complete","completed","success","succeeded","error","failed","canceled","cancelled"].some((k) => s.includes(k)) || (typeof p === "number" && p >= 100);
                                return launching || (!!jobId && !isDone);
                            })()}
                            progressPercent={typeof statusQuery.data?.progress === "number" ? statusQuery.data?.progress : undefined}
                            statusText={statusQuery.data?.status}
                        />
                    </div>

                </div>

            </div>
        </div>

    );
}

export default LLMmodelFinetuning;

