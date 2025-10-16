import { useRef, useState } from 'react';
import type { DocGenRequestType } from '~/api/api';
import useDocGenStreamMutation from './useDocGenStreamMutation';

/**
 * 🎯 DocGen 스트림 요청/상태를 한 곳에서 관리
 */
const useDocGenStreamManager = ({ slug }: { slug: string }) => {
    const [streaming, setStreaming] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [chatId, setChatId] = useState<number | undefined>(); // ← 추가
    const [generatedDoc, setGeneratedDoc] = useState(''); // 생성 완료된 문서
    const controllerRef = useRef<AbortController | null>(null);
    const [pendingRequest, setPendingRequest] = useState<DocGenRequestType | null>(null);

    const mutation = useDocGenStreamMutation({
        slug,
        onController: controller => {
            controllerRef.current = controller;
        },
        onChunk: text => {
            setStreaming(prev => prev + text);
        },
        onDone: (fullText: string, receivedChatId?: number) => {
            setGeneratedDoc(fullText);
            if (receivedChatId) {
                setChatId(receivedChatId);
            }
            setStreaming('');
            setPendingRequest(null);
            setIsStreaming(false);
            controllerRef.current = null;
        },
        onError: error => {
            console.error('DocGen 스트리밍 에러:', error);
            setStreaming('');
            setIsStreaming(false);
            setPendingRequest(null);
            controllerRef.current = null;
        },
    });

    const startDocGen = (payload: DocGenRequestType) => {
        console.log('📄 DocGen 실행:', payload);
        setStreaming('');
        setGeneratedDoc('');
        setChatId(undefined);
        setPendingRequest(payload);
        setIsStreaming(true);
        mutation.mutate(payload);
    };

    const stopDocGen = () => {
        controllerRef.current?.abort();
        setStreaming('');
        setGeneratedDoc('');
        setChatId(undefined);
        setPendingRequest(null);
        setIsStreaming(false);
        controllerRef.current = null;
    };
    const reset = () => {
        setStreaming('');
        setGeneratedDoc('');
        setChatId(undefined);
        setPendingRequest(null);
        setIsStreaming(false);
        controllerRef.current = null;
    };

    return {
        displayText: streaming || generatedDoc,
        isStreaming, // 스트리밍 중 여부
        pendingRequest,
        chatId,
        startDocGen,
        stopDocGen,
        reset,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
};
export default useDocGenStreamManager;
