// app/shared/hooks/useRenameWorkspaceMutation.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";

type Payload = { slug: string; name: string };

const useRenameWorkspaceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["rename-workspace"],
    mutationFn: async ({ slug, name }: Payload) => {
      // TODO: 실제 API 준비되면 주석 교체
      return api.v1
        .updateWorkspaceV1WorkspaceSlugUpdatePost(slug, { name })
        .then((r) => r.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces-qa"] });
    },
  });
};

export default useRenameWorkspaceMutation;
