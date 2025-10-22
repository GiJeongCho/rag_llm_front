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

// Qwen3 파서: <think></think> 태그
const qwenParser: ReasoningParserType = {
    name: 'Qwen3',
    // 부분 매칭 허용: <, <t, <th, <thi, <think 등도 감지
    detect: content => /<thi?n?k?>/i.test(content) || /<think>/i.test(content),
    parse: content => {
        const thinkRegex = /<think>([\s\S]*?)<\/think>/gi;
        const matches = [...content.matchAll(thinkRegex)];

        if (matches.length > 0) {
            const reasoning = matches.map(m => m[1].trim()).join('\n\n');
            const answer = content.replace(thinkRegex, '').trim();
            return { reasoning, answer };
        }

        // 스트리밍 중: <think> 시작했지만 아직 안 닫힘
        const openThinkMatch = content.match(/<think>([\s\S]*?)$/i);
        if (openThinkMatch) {
            return { reasoning: openThinkMatch[1].trim() || content.trim(), answer: '' };
        }

        return { reasoning: content.trim(), answer: '' };
    },
    // 완료 조건: </think> 닫힘 태그 존재
    isComplete: content => /<\/think>/i.test(content),
};

export default qwenParser;
