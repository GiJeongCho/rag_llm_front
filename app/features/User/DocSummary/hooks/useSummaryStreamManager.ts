import { useRef, useState } from 'react';
import type { SummaryRequestType } from '~/api/api';
import useSummaryStreamMutation from './useSummaryStreamMutation';

/**
 * 🎯 문서 요약 스트림 요청/상태를 한 곳에서 관리
 * - 스트리밍 텍스트 누적
 * - 로딩 상태 관리
 * - 스트리밍 중단 기능
 */
const useSummaryStreamManager = ({ slug }: { slug: string }) => {
    const [streaming, setStreaming] = useState('');
    const [completedText, setCompletedText] = useState('');
    const [chatId, setChatId] = useState<number | undefined>(); // ← 추가
    const [pendingRequest, setPendingRequest] = useState<SummaryRequestType | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);

    const streamMutation = useSummaryStreamMutation({
        slug,
        onController: controller => {
            controllerRef.current = controller;
        },
        onChunk: text => {
            setStreaming(prev => prev + text);
        },
        onDone: (fullText: string, recivedChatId: number) => {
            //chatID 받아오기
            setCompletedText(fullText || streaming);
            setChatId(recivedChatId);
            setStreaming('');
            setPendingRequest(null);
            setIsStreaming(false);
            controllerRef.current = null;
        },
        onError: () => {
            setStreaming('');
            setPendingRequest(null);
            setIsStreaming(false);
            controllerRef.current = null;
        },
    });

    const startSummary = (payload: SummaryRequestType) => {
        setPendingRequest(payload);
        setStreaming('');
        setCompletedText('');
        setChatId(undefined); // 초기화
        setIsStreaming(true);
        streamMutation.mutate(payload);
    };

    const stopSummary = () => {
        controllerRef.current?.abort();
        setStreaming('');
        setCompletedText('');
        setChatId(undefined); // 초기화
        setPendingRequest(null);
        setIsStreaming(false);
        controllerRef.current = null;
    };

    const reset = () => {
        setStreaming('');
        setPendingRequest(null);
        setIsStreaming(false);
        controllerRef.current = null;
    };

    return {
        displayText: streaming || completedText,
        pendingRequest,
        isStreaming,
        chatId,
        startSummary,
        stopSummary,
        reset,
        isPending: streamMutation.isPending,
        isError: streamMutation.isError,
        error: streamMutation.error,
    };
};

export default useSummaryStreamManager;
