import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import type { StreamChatRequestType } from '~/api/api';
import { useReasoningParser } from '~/shared/hooks/useReasoningHooks/useReasoningParser';
import useUpdateReasoningDurationMutation from '~/shared/hooks/useUpdateReasoningDurationMutation';
import useStreamChatStream from './useStreamChatStream';
/**
 * 🎯 스트림 요청/상태를 한 곳에서 관리
 */
const useChatStreamManager = ({ slug, threadSlug }: { slug: string | undefined; threadSlug: string | undefined }) => {
    const [streaming, setStreaming] = useState('');
    const [pendingUser, setPendingUser] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);
    const reasoningDurationRef = useRef<number>(0);
    const { elapsedTime, isComplete } = useReasoningParser(streaming, false);
    const qc = useQueryClient();
    const [sources, setSources] = useState<any[]>([]);
    useEffect(() => {
        if (isComplete && elapsedTime > 0) {
            reasoningDurationRef.current = elapsedTime;
            console.log('📊 Reasoning duration 캡처:', elapsedTime);
        }
    }, [isComplete, elapsedTime]);

    useEffect(() => {
        setStreaming('');
        setPendingUser('');
        setIsStreaming(false);
        setSources([]);
    }, [slug, threadSlug]);

    // 추론시간 업데이트
    const updateReasoningDuration = useUpdateReasoningDurationMutation({
        slug: slug ?? '',
        onSuccess: async () => {
            console.log('✅ Reasoning duration 업데이트 완료');
            console.log('🔄 History refetch 시작');
            await qc.refetchQueries({
                queryKey: ['chat-history', slug, threadSlug],
                type: 'active',
            });
            console.log('✅ History refetch 완료');
        },
        onError: error => {
            console.error('❌ Reasoning duration 업데이트 실패:', error);
        },
    });

    const stream = useStreamChatStream({
        slug,
        threadSlug,
        category: 'qna',
        reasoningDuration: reasoningDurationRef.current,
        onController: controller => {
            controllerRef.current = controller;
        },
        onChunk: text => {
            setStreaming(prev => prev + text);
        },
        onSources: sources => {
            // 🔥 소스가 먼저 도착하면 상태 업데이트
            setSources(sources);
        },
        onDone: () => {
            setStreaming('');
            setPendingUser('');
            setIsStreaming(false);
            controllerRef.current = null;
        },
        onError: () => {
            setStreaming('');
            setPendingUser('');
            setIsStreaming(false);
            controllerRef.current = null;
        },
    });

    const sendMessage = (message: string, payload: StreamChatRequestType) => {
        console.log('💬 메시지 전송:', message);
        console.log('📦 Payload:', payload);

        // 새로운 메시지 전송 시 이전 추론시간 초기화
        reasoningDurationRef.current = 0;
        setSources([]);

        setPendingUser(message);
        setStreaming('');
        setIsStreaming(true);

        stream.mutate(payload, {
            onSuccess: chatId => {
                // 1️⃣ 스트림 완료 후 reasoningDuration 저장 (저장 성공 시 자동으로 refetch)
                if (chatId && reasoningDurationRef.current > 0) {
                    console.log('💾 Reasoning duration 저장 시도:', {
                        chatId,
                        duration: reasoningDurationRef.current,
                    });
                    console.log('chatId', chatId);
                    console.log('reasoningDuration', reasoningDurationRef.current);
                    updateReasoningDuration.mutate({
                        chatId,
                        data: { reasoningDuration: reasoningDurationRef.current },
                    });
                } else {
                    // reasoningDuration이 없으면 바로 refetch
                    console.log('🔄 History refetch 시작 (reasoningDuration 없음)');
                    qc.refetchQueries({
                        queryKey: ['chat-history', slug, threadSlug],
                        type: 'active',
                    });
                }
            },
        });
    };

    const stopStreaming = () => {
        controllerRef.current?.abort();
        setStreaming('');
        setPendingUser('');
        setIsStreaming(false);
        controllerRef.current = null;
    };

    return {
        streaming,
        pendingUser,
        isStreaming,
        sources,
        sendMessage,
        stopStreaming,
        isPending: stream.isPending,
    };
};
export default useChatStreamManager;
