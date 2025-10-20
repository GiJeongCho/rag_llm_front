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

// GPT-OSS-20B 파서: Assistantfinal 또는 助手finala
const gptOssParser: ReasoningParserType = {
    name: 'gpt-oss-20b',
    // 부분 매칭: ana, anal, analy, analys, analysi, analysis 등
    detect: content => /analysis/i.test(content),
    parse: content => {
        // "final"을 기준으로 split하고, final이 포함된 줄 전체를 제거
        const finalRegex = /(Assist(ant)?|助手)final/i;
        const parts = content.split(finalRegex);

        if (parts.length > 1) {
            // final이 있으면 (추론 완료) - reasoning과 answer 분리
            const reasoning = parts[0].trim();
            const answer = parts.slice(1).join('').trim();
            return { reasoning: reasoning, answer };
        }

        // final이 아직 없으면 (스트리밍 중) - 전체가 reasoning
        return { reasoning: content.trim(), answer: '' };
    },
    // 완료 조건: final 패턴 존재
    isComplete: content => /(Assistant|助手)final[^\n]*/i.test(content),
};

export default gptOssParser;

// assistfinal 인식 (Assist + final)
// Assistantfinal 인식 (Assistant + final)
// 助手final 인식
