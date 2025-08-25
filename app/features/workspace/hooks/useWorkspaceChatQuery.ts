import { useQuery } from "@tanstack/react-query";
import api from "~/shared/api";

const useWorkspaceChatQuery = (slug: string, threadSlug: string) => {
  return useQuery({
    queryKey: ["workspace-chat", slug, threadSlug],
    queryFn: async () => {
      if (!slug || !threadSlug) throw new Error("Slug and ThreadSlug are Required");
      const res = await api.v1.getWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet(
        slug, threadSlug
      );
      return res.data;
    },
    enabled: !!slug && !!threadSlug,
  });
};
export default useWorkspaceChatQuery;