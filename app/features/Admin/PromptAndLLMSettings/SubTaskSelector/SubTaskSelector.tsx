import useI18n from "~/shared/hooks/useI18n";

type Props = {
    subTask: string;
    setSubTask: (val: string) => void;
};

const SubTaskSelector = ({ subTask, setSubTask }: Props) => {
    const { tx } = useI18n();
    return (
        <div>
            <label>{tx("세부 테스크", "Sub task")}</label>
            <select value={subTask} onChange={(e) => setSubTask(e.target.value)}>
                <option value="">{tx("선택하세요", "Select")}</option>
                <option value="business_trip">{tx("출장계획서", "Business trip plan")}</option>
                <option value="meeting">{tx("회의록", "Meeting minutes")}</option>
                <option value="report">{tx("보고서", "Report")}</option>
            </select>
        </div>
    );
};

export default SubTaskSelector;

