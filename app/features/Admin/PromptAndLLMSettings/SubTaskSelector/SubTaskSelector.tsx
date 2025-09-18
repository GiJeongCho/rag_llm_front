type Props = {
    subTask: string;
    setSubTask: (val: string) => void;
};

const SubTaskSelector = ({ subTask, setSubTask }: Props) => {
    return (
        <div>
            <label>세부 테스크</label>
            <select value={subTask} onChange={(e) => setSubTask(e.target.value)}>
                <option value="">선택하세요</option>
                <option value="travel_plan">출장계획서</option>
                <option value="meeting_minutes">회의록</option>
                <option value="report">보고서</option>
            </select>
        </div>
    );
};

export default SubTaskSelector;

