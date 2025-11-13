import { useEffect, useRef, useState } from 'react';
import { isReasoningComplete, isReasoningMode, ReasoningParser } from '../../lib/reasoningParser/reasoningParser';

/**
 * 추론 파싱 + 시간 추적 통합 커스텀 훅
 * @param content 스트리밍 컨텐츠
 * @returns 파싱 결과, 경과 시간, 추론 모드 여부
 */
export const useReasoningParser = (content: string, skipTimer = false) => {
    // 1. 파싱
    const { reasoning, answer } = ReasoningParser(content);
    // 2. 추론 모드 감지
    const isReasoning = isReasoningMode(content);
    // 3. 추론 완료 감지
    const isComplete = isReasoningComplete(content);

    // 3. 시간 추적
    const [elapsedTime, setElapsedTime] = useState<number>(0);
    const hasStartedRef = useRef<boolean>(false);
    const hasCompletedRef = useRef<boolean>(false);
    const startTimeRef = useRef<number>(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // 🎯 skipTimer가 true면 타이머 로직 실행 안 함
        if (skipTimer) return;

        // reasoning 모드가 감지되고 아직 시작하지 않았으면 타이머 시작
        if (isReasoning && !hasStartedRef.current) {
            console.log('✅ 타이머 시작!');
            hasStartedRef.current = true;
            startTimeRef.current = Date.now();
            // 100ms마다 실시간 업데이트
            intervalRef.current = setInterval(() => {
                const elapsed = (Date.now() - startTimeRef.current) / 1000;
                setElapsedTime(elapsed);
            }, 100);
        }

        // reasoning이 완료되면 타이머 정지
        if (isComplete && hasStartedRef.current && !hasCompletedRef.current) {
            console.log('⏹️ 타이머 정지! (reasoning 완료)');
            hasCompletedRef.current = true;
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            // 최종 시간 고정
            const finalTime = (Date.now() - startTimeRef.current) / 1000;
            setElapsedTime(finalTime);
        }
        // reasoning이 더 이상 감지되지 않으면 타이머 정지
        if (!isReasoning && hasStartedRef.current && intervalRef.current) {
            console.log('⏹️ 타이머 정지! (reasoning 종료)');
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }
    }, [content, reasoning, isReasoning, isComplete, skipTimer]);

    // 컴포넌트 언마운트 시 리셋
    useEffect(() => {
        //content가 없으면 리셋
        if (!content) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            hasStartedRef.current = false;
            hasCompletedRef.current = false;
            setElapsedTime(0);
        }
    }, [content]);

    return {
        reasoning,
        answer,
        isReasoning: isReasoning || reasoning !== null,
        elapsedTime,
        isComplete,
    };
};
