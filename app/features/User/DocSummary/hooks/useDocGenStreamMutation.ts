import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '~/api';
import type { DocGenRequestType } from '~/api/api';
import postStream from '~/shared/lib/stream';

type Params = {
    slug: string;
    onController?: (controller: AbortController) => void;
    onChunk?: (text: string) => void;
    onMessage?: (data: unknown) => void;
    onDone?: (fullText: string, chatId?: number) => void;
    onError?: (error: unknown) => void;
};

/**
 * 문서 생성 스트리밍 Mutation
 * Chat 스트리밍과 유사하지만 DocGen 전용
 */
const useDocGenStreamMutation = ({ slug, onController, onChunk, onMessage, onDone, onError }: Params) => {
    const qc = useQueryClient();

    return useMutation({
        mutationKey: ['doc-gen-stream', slug],
        mutationFn: async (data: DocGenRequestType) => {
            const base = api.instance.defaults.baseURL || '';
            const url = `${base}/v1/workspace/${slug}/doc-gen/stream`;

            const controller = new AbortController();
            onController?.(controller);

            await postStream(url, data, {
                signal: controller.signal,
                onChunk: text => {
                    if (onChunk) onChunk(text);
                },
                onMessage,
                onDone: (fullText, chatId?: number) => {
                    onDone?.(fullText, chatId);
                },
                onError,
            });
        },
        onSuccess: async (result, variables) => {
            // 캐시에 결과 저장 (30분 유지)
            qc.setQueryData(['doc-gen-result', slug, variables.userPrompt], { content: result, timestamp: Date.now() });
            // await qc.refetchQueries({
            //     queryKey: ['doc-gen-history', slug],  // 문서 생성 이력을 가져오는 쿼리가 있다면
            //     type: 'active',
            // });
        },
        // gcTime: 30 * 60 * 1000, mutation에서 사용불가
    });
};

export default useDocGenStreamMutation;
