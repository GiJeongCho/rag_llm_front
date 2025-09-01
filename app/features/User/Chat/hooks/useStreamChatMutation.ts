import { useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { StreamChatRequestType } from "~/api/api";

type Params = {
    slug: string;
    threadSlug: string;
    category?: "qa";
  };

  const  useStreamChatMutation = ({ slug, threadSlug, category = "qa" }: Params) => {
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
        console.log("res.data", res.data);
        return res.data;
      },
    });
  }

export default useStreamChatMutation;