import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';
import type { StreamChatRequestType } from '~/api/api';
import postStream from '~/shared/lib/stream';

type Params = {
    slug: string | undefined;
    threadSlug: string | undefined;
    category?: 'qa';
    onController?: (controller: AbortController) => void;
    onChunk?: (text: string) => void;
    onMessage?: (data: unknown) => void;
    onDone?: (fullText: string) => void;
    onError?: (err: unknown) => void;
    reasoningDuration?: number;
};

const useStreamChatStream = ({ slug, threadSlug, category = 'qa', onController, onChunk, onMessage, onDone, onError }: Params) => {
    const qc = useQueryClient();
    const key = ['chat-history', slug, threadSlug] as const;

    return useMutation({
        mutationKey: ['stream-chat', slug, threadSlug, category],
        mutationFn: async (data: StreamChatRequestType) => {
            // 파라미터 체크
            if (!slug || !threadSlug) {
                throw new Error('slug와 threadSlug가 필요합니다.');
            }

            const base = api.instance.defaults.baseURL || '';
            const url = `${base}/v1/workspace/${slug}/thread/${threadSlug}/stream-chat?category=${encodeURIComponent(category)}`;

            const controller = new AbortController();
            onController?.(controller);

            let capturedChatId: number | undefined;

            // 1️⃣ 스트림 완료
            await postStream(url, data, {
                signal: controller.signal,
                onChunk: t => {
                    if (onChunk) onChunk(t);
                },
                onMessage: (msg: any) => {
                    if (msg?.done && msg?.chat_id) {
                        capturedChatId = msg.chat_id;
                    }
                    onMessage?.(msg);
                },
                onDone: full => {
                    onDone?.(full);
                },
                onError,
            });
            return capturedChatId;
        },
        onSuccess: async () => {
            // 3️⃣ History refetch
            console.log('🔄 History refetch 시작');
            await qc.refetchQueries({
                queryKey: key,
                type: 'active',
            });
            console.log('✅ History refetch 완료');
        },
    });
};

export default useStreamChatStream;
