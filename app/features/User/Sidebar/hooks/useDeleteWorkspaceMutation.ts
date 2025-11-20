import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";

const useDeleteWorkspaceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["delete-workspace"],
    mutationFn: async (slug: string) => {
      return api.v1
        .deleteWorkspaceV1WorkspaceSlugDelete(slug)
        .then((r) => r.data);
    },
    onSuccess: () => {
      // 워크스페이스 목록 관련 쿼리 무효화
      queryClient.invalidateQueries({ queryKey: ["workspaces-qna"] });
    },
  });
};

export default useDeleteWorkspaceMutation;
