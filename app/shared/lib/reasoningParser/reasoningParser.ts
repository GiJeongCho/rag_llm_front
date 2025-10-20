import defaultParser from './defaultParser';
import gptOssParser from './gptOssParser';
import qwenParser from './qwenParser';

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

// 파서 목록 (우선순위 순서)
const PARSERS: ReasoningParserType[] = [
    qwenParser, //qwen 추론인경우
    gptOssParser, //gpt oss 추론인경우
    defaultParser, // 항상 마지막 (추론 없음)
];

/**
 * 자동으로 적절한 파서를 선택하여 응답 파싱
 */
const ReasoningParser = (content: string): ParsedResponse => {
    const parser = PARSERS.find(p => p.detect(content));
    return parser ? parser.parse(content) : defaultParser.parse(content);
};

/**
 * 특정 모델 타입으로 파싱 (선택적)
 */
const parseByModel = (content: string, modelType?: string): ParsedResponse => {
    if (modelType) {
        const parser = PARSERS.find(p => p.name.toLowerCase().includes(modelType.toLowerCase()));
        if (parser) {
            return parser.parse(content);
        }
    }
    return ReasoningParser(content);
};

/**
 * 추론 모드인지 감지 (defaultParser 제외)
 */
const isReasoningMode = (content: string): boolean => {
    // defaultParser를 제외한 실제 reasoning 파서들만 체크
    const reasoningParsers = PARSERS.filter(p => p.name !== 'Default');
    return reasoningParsers.some(p => p.detect(content));
};

/**
 * 추론이 완료되었는지 감지 (각 파서의 isComplete 호출)
 */
const isReasoningComplete = (content: string): boolean => {
    const parser = PARSERS.find(p => p.detect(content));
    if (parser && parser.isComplete) {
        return parser.isComplete(content);
    }
    return false;
};

export { isReasoningComplete, isReasoningMode, parseByModel, ReasoningParser };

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
