type ParsedResponse = {
    reasoning: string | null; // 추론 과정
    answer: string; // 실제 답변
};
type ReasoningParserType = {
    name: string;
    detect: (content: string) => boolean;
    parse: (content: string) => ParsedResponse;
    isComplete?: (content: string) => boolean;
};

// 기본 파서: 추론 없음
const defaultParser: ReasoningParserType = {
    name: 'Default',
    detect: () => true,
    parse: content => ({ reasoning: null, answer: content }),
    isComplete: () => true, // 추론이 없으므로 항상 완료
};
export default defaultParser;
