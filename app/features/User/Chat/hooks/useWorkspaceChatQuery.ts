import { useQuery } from "@tanstack/react-query";
import api from "~/api";

const useWorkspaceChatQuery = (slug: string, threadSlug: string) => {
  console.log("\nslug :", slug, "\nthreadSlug :", threadSlug);

  return useQuery({
    queryKey: ["Chat-chat", slug, threadSlug], //TODO 이렇게 queryKey 관리하는거 잘했어요
    queryFn: async () => {
      const res = await api.v1.getWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet(
        slug, threadSlug
      );
      console.log("res.data", res.data);
      return res.data;
    },
    enabled: !!slug && !!threadSlug,
  });
};
export default useWorkspaceChatQuery;
