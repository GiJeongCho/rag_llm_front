import { useMutation } from "@tanstack/react-query";
import api from "~/shared/api";
import type { StreamChatRequestType } from "~/shared/api/api";

type Params = {
    slug: string;
    threadSlug: string;
    category?: "qa";
  };

  export function useStreamChatMutation({ slug, threadSlug, category = "qa" }: Params) {
    return useMutation({
      mutationKey: ["stream-chat", slug, threadSlug, category],
      mutationFn: async (data: StreamChatRequestType) => {
        const res =
          await api.v1.streamChatQaEndpointV1WorkspaceSlugThreadThreadSlugStreamChatPost(
            slug,
            threadSlug,
            { category },
            data
          );
        return res.data;
      },
    });
  }