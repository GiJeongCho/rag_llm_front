// app/shared/hooks/useRenameThreadMutation.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";

type Payload = { workspaceSlug: string; threadSlug: string; name: string };

const useRenameThreadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["rename-thread"],
    mutationFn: async ({ workspaceSlug, threadSlug, name }: Payload) => {
      // TODO: 실제 API 준비되면 주석 교체
      return api.v1
        .updateWorkspaceThreadNameV1WorkspaceSlugThreadThreadSlugUpdatePost(
          workspaceSlug,
          threadSlug,
          { name }
        )
        .then((r) => r.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces-qna"] });
    },
  });
};

export default useRenameThreadMutation;
