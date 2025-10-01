import { useRef, useState } from 'react';
import type { StreamChatRequestType } from '~/api/api';
import useStreamChatStream from './useStreamChatStream';

/**
 * 🎯 스트림 요청/상태를 한 곳에서 관리
 */
const useChatStreamManager = ({ slug, threadSlug }: { slug: string; threadSlug: string }) => {
    const [streaming, setStreaming] = useState('');
    const [pendingUser, setPendingUser] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);

    const streamMutation = useStreamChatStream({
        slug,
        threadSlug,
        category: 'qa',
        onController: controller => {
            controllerRef.current = controller;
        },
        onChunk: text => {
            setStreaming(prev => prev + text);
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
        setPendingUser(message);
        setStreaming('');
        setIsStreaming(true);
        streamMutation.mutate(payload);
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
        sendMessage,
        stopStreaming,
        isPending: streamMutation.isPending,
    };
};
export default useChatStreamManager;
