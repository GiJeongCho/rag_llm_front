// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import api from '~/api';
// import type { StreamChatRequestType } from '~/api/api';
// import postStream from '~/shared/lib/stream';

// type Params = {
//     slug: string;
//     threadSlug: string;
//     category?: 'qna';
//     onController?: (controller: AbortController) => void;
//     onChunk?: (text: string) => void;
//     onMessage?: (data: unknown) => void;
//     onDone?: (fullText: string) => void;
//     onError?: (err: unknown) => void;
// };

// const useStreamChatStream = ({ slug, threadSlug, category = 'qna', onController, onChunk, onMessage, onDone, onError }: Params) => {
//     const qc = useQueryClient();
//     const key = ['chat-history', slug, threadSlug] as const;

//     return useMutation({
//         mutationKey: ['stream-chat', slug, threadSlug, category],
//         mutationFn: async (data: StreamChatRequestType) => {
//             const base = api.instance.defaults.baseURL || '';
//             const url = `${base}/v1/workspace/${slug}/thread/${threadSlug}/stream-chat?category=${encodeURIComponent(category)}`;

//             const controller = new AbortController();
//             onController?.(controller);

//             await postStream(url, data, {
//                 signal: controller.signal,
//                 onChunk: t => {
//                     if (onChunk) onChunk(t);
//                 },
//                 onMessage,
//                 onDone: full => {
//                     onDone?.(full);
//                 },
//                 onError,
//             });
//         },
//         onSuccess: async () => {
//             // 백그라운드에서 조용히 데이터 갱신 (깜빡임 없음)
//             await qc.refetchQueries({
//                 queryKey: key,
//                 type: 'active',
//             });
//         },
//     });
// };

// export default useStreamChatStream;