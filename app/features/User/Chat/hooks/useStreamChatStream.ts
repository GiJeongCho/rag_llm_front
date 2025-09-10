// app/features/User/Chat/hooks/useStreamChatStream.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";
import type { StreamChatRequestType } from "~/api/api";
import postStream from "~/shared/lib/stream";

type Params = {
  slug: string;
  threadSlug: string;
  category?: "qa";
  onController?: (controller: AbortController) => void;
  onChunk?: (text: string) => void;
  onMessage?: (data: unknown) => void;
  onDone?: (fullText: string) => void;
  onError?: (err: unknown) => void;
};

const useStreamChatStream = ({
  slug,
  threadSlug,
  category = "qa",
  onController,
  onChunk,
  onMessage,
  onDone,
  onError,
}: Params) => {
  const qc = useQueryClient();
  const key = ["chat-history", slug, threadSlug] as const;

  return useMutation({
    mutationKey: ["stream-chat", slug, threadSlug, category],
    mutationFn: async (data: StreamChatRequestType) => {
      const base = api.instance.defaults.baseURL || "";
      const url = `${base}/v1/workspace/${slug}/thread/${threadSlug}/stream-chat?category=${encodeURIComponent(
        category
      )}`;

      const controller = new AbortController();
      onController?.(controller);

      await postStream(url, data, {
        signal: controller.signal,
        onChunk: (t) => {
          if (onChunk) onChunk(t);
          // 진행 중 캐시 반영
          qc.setQueryData(key, (prev: any) => {
            const streaming = (prev?.streaming || "") + t;
            return { ...(prev || {}), streaming };
          });
        },
        onMessage,
        onDone: (full) => {
          onDone?.(full);
        },
        onError,
      });
    },
    onSettled: () => {
      //DB 반영된 히스토리로 교체
      qc.invalidateQueries({ queryKey: key });
    },
  });
};

export default useStreamChatStream;
