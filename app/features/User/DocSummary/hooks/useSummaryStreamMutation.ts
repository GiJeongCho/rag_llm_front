import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';
import type { SummaryRequestType } from '~/api/api';
import postStream from '~/shared/lib/stream';

type Params = {
    slug: string;
    onController?: (controller: AbortController) => void;
    onChunk?: (text: string) => void;
    onMessage?: (data: unknown) => void;
    onDone?: (fullText: string, chatId: number) => void;
    onError?: (error: unknown) => void;
};

/**
 * 문서 요약 스트리밍 Mutation
 * Chat 스트리밍과 유사하지만 Summary 전용
 */
const useSummaryStreamMutation = ({ slug, onController, onChunk, onMessage, onDone, onError }: Params) => {
    const qc = useQueryClient();

    return useMutation({
        mutationKey: ['summary-stream', slug],
        mutationFn: async (data: SummaryRequestType) => {
            const base = api.instance.defaults.baseURL || '';
            const url = `${base}/v1/workspace/${slug}/summary/stream`;

            const controller = new AbortController();
            onController?.(controller);

            let fullResult = ''; // 전체 텍스트 누적적
            let capturedChatId: number | undefined;
            await postStream(url, data, {
                signal: controller.signal,
                onChunk: text => {
                    if (onChunk) onChunk(text);
                },
                onMessage: (msg: any) => {
                    //done 메세지에서 chat_id 추출
                    if (msg.done && msg?.chat_id) {
                        capturedChatId = typeof msg.chat_id === 'string' ? parseInt(msg.chat_id.trim(), 10) : msg.chat_id;
                    }
                    onMessage?.(msg);
                },
                onDone: fullText => {
                    onDone?.(fullText, capturedChatId ?? 0);
                },
                onError,
            });
            return { fullResult, chatId: capturedChatId };
        },
        onSuccess: async (result, variables) => {
            // 캐시에 결과 저장 (30분 유지)
            qc.setQueryData(['summary-result', slug, variables.userPrompt], { content: result, timestamp: Date.now() });
            // await qc.refetchQueries({
            //     queryKey: ['doc-gen-history', slug],  // 문서 생성 이력을 가져오는 쿼리가 있다면
            //     type: 'active',
            // });
        },
        // gcTime: 30 * 60 * 1000, mutation에서 사용불가
    });
};

export default useSummaryStreamMutation;
