export interface ParsedResponse {
    reasoning: string | null; // 추론 과정
    answer: string; // 실제 답변
}

export interface ReasoningParser {
    name: string;
    detect: (content: string) => boolean;
    parse: (content: string) => ParsedResponse;
}

// Qwen3 파서: <think></think> 태그
const qwenParser: ReasoningParser = {
    name: 'Qwen3',
    detect: content => /<think>/i.test(content),
    parse: content => {
        const thinkRegex = /<think>([\s\S]*?)<\/think>/gi;
        const matches = [...content.matchAll(thinkRegex)];

        if (matches.length > 0) {
            const reasoning = matches.map(m => m[1].trim()).join('\n\n');
            const answer = content.replace(thinkRegex, '').trim();
            return { reasoning, answer };
        }

        return { reasoning: null, answer: content };
    },
};

// GPT-OSS-20B 파서: Assistantfinal 또는 助手final
const gptOssParser: ReasoningParser = {
    name: 'GPT-OSS-20B',
    detect: content => /(Assistant|助手)final/i.test(content),
    parse: content => {
        const finalRegex = /(Assistant|助手)final\s*/i;
        const parts = content.split(finalRegex);

        if (parts.length > 2) {
            // finalRegex가 매칭되면 parts는 [추론, 매칭텍스트, 답변] 형태
            const reasoning = parts[0].trim();
            const answer = parts.slice(2).join('').trim();
            return { reasoning: reasoning || null, answer };
        }

        return { reasoning: null, answer: content };
    },
};

// 기본 파서: 추론 없음
const defaultParser: ReasoningParser = {
    name: 'Default',
    detect: () => true,
    parse: content => ({ reasoning: null, answer: content }),
};

// 파서 목록 (우선순위 순서)
const PARSERS: ReasoningParser[] = [
    qwenParser,
    gptOssParser,
    defaultParser, // 항상 마지막
];

/**
 * 자동으로 적절한 파서를 선택하여 응답 파싱
 */
export function parseReasoningResponse(content: string): ParsedResponse {
    const parser = PARSERS.find(p => p.detect(content));
    return parser ? parser.parse(content) : defaultParser.parse(content);
}

/**
 * 특정 모델 타입으로 파싱 (선택적)
 */
export function parseByModel(content: string, modelType?: string): ParsedResponse {
    if (modelType) {
        const parser = PARSERS.find(p => p.name.toLowerCase().includes(modelType.toLowerCase()));
        if (parser) {
            return parser.parse(content);
        }
    }
    return parseReasoningResponse(content);
}

/** 새 모델 추가 예시
 * 
 const deepseekParser: ReasoningParser = {
    name: 'DeepSeek',
    detect: (content) => /\[Thinking\]/i.test(content),
    parse: (content) => {
        const thinkingRegex = /\[Thinking\]([\s\S]*?)\[\/Thinking\]/gi;
        // ... 파싱 로직
    },
};

// PARSERS 배열에 추가 (defaultParser 앞에)
const PARSERS: ReasoningParser[] = [
    qwenParser,
    gptOssParser,
    deepseekParser,  // 새로 추가
    defaultParser,
];
 * 
 */
