import { useMutation } from '@tanstack/react-query';
import api from '~/api';
import type { StreamChatRequestType } from '~/api/api';
import postStream from '~/shared/lib/stream';

type Params = {
    slug: string | undefined;
    threadSlug: string | undefined;
    category?: 'qna';
    onController?: (controller: AbortController) => void;
    onChunk?: (text: string) => void;
    onMessage?: (data: unknown) => void;
    onDone?: (fullText: string) => void;
    onSources?: (sources: any[]) => void; 
    onError?: (err: unknown) => void;
    reasoningDuration?: number;
};

const useStreamChatStream = ({ slug, threadSlug, category = 'qna', onController, onChunk, onMessage, onDone, onSources, onError }: Params) => {
    return useMutation({
        mutationKey: ['stream-chat', slug, threadSlug, category],
        meta: {
            suppressGlobalLoading: true,
        },
        mutationFn: async (data: StreamChatRequestType) => {
            // 파라미터 체크
            if (!slug || !threadSlug) {
                throw new Error('slug와 threadSlug가 필요합니다.');
            }

            const base = api.instance.defaults.baseURL || '';
            const url = `${base === '/' ? '' : base}/v1/workspace/${slug}/thread/${threadSlug}/stream-chat?category=${encodeURIComponent(category)}`;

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
                    // 🔥 소스 이벤트 감지
                    if (msg?.sources) {
                        onSources?.(msg.sources);
                    }
                    // 완료 이벤트
                    if (msg?.done && msg?.chat_id) {
                        capturedChatId = msg.chat_id;
                    }
                    onMessage?.(msg);
                },
                onDone: (full) => {
                    onDone?.(full);
                },
                onError,
            });
            return capturedChatId;
        },
        onSuccess: async () => {},
    });
};

export default useStreamChatStream;
