import { useEffect, useRef, useState } from 'react';
import { isReasoningMode } from '~/shared/lib/reasoningParser/reasoningParser';

/**
 * 초 단위 시간을 사람이 읽기 쉬운 형태로 변환
 * @param seconds 초 단위 시간
 * @returns "9 seconds", "1 minute 7 seconds" 등
 */
const formatThinkingDuration = (seconds: number): string => {
    if (seconds < 60) {
        return `${Math.round(seconds)}sec`;
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);

    if (remainingSeconds === 0) {
        return `${minutes}min`;
    }
    return `${minutes}min ${remainingSeconds}sec`;
};

/**
 * reasoning 시간 추적 커스텀 훅
 * @param content 스트리밍 컨텐츠
 * @param reasoning 파싱된 reasoning 텍스트
 * @returns elapsedTime(경과 시간), isReasoning(추론 모드 여부)
 */
export const useReasoningTimer = (content: string, reasoning: string | null) => {
    const [elapsedTime, setElapsedTime] = useState<number>(0);
    const [hasStarted, setHasStarted] = useState<boolean>(false);
    const startTimeRef = useRef<number>(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // ReasoningParser의 detect 로직 사용
    const isReasoning = isReasoningMode(content);

    useEffect(() => {
        // reasoning 모드가 감지되고 아직 시작하지 않았으면 타이머 시작
        if (isReasoning && !hasStarted) {
            setHasStarted(true);
            startTimeRef.current = Date.now();

            // 100ms마다 실시간 업데이트
            intervalRef.current = setInterval(() => {
                const elapsed = (Date.now() - startTimeRef.current) / 1000;
                setElapsedTime(elapsed);
            }, 100);
        }

        // reasoning이 완전히 파싱되면 타이머 정지
        if (reasoning !== null && hasStarted && intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            // 최종 시간 고정
            const finalTime = (Date.now() - startTimeRef.current) / 1000;
            setElapsedTime(finalTime);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [content, reasoning, isReasoning, hasStarted]);

    // 컴포넌트 언마운트 시 리셋
    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            setHasStarted(false);
            setElapsedTime(0);
        };
    }, []);

    return { elapsedTime, isReasoning: isReasoning || reasoning !== null };
};

export default formatThinkingDuration;
