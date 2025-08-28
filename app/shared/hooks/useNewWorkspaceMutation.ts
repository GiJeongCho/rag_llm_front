import { useQueryClient, useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { NewWorkspaceBodyType } from "~/api/api";

const useNewWorkspaceMutation=(category: string) => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationKey: ["create-new-workspace", category],
      mutationFn: (name: string) => {
        const workspaceData : NewWorkspaceBodyType = {
            name,
            similarityThreshold: 0.25,
            temperature: 0.7,
            chatHistory: 20,
            systemPrompt: "",
            queryRefusalResponse: "There is no information about this topic.",
            chatMode: "chat",
            topN: 4,
          };
          console.log({workspaceData});
          return api.v1.createNewWorkspaceV1WorkspaceNewPost({ category }, workspaceData).then(r => r.data);
      },
      onSuccess:() => {
        // 워크스페이스 생성 성공 시 관련 쿼리들을 무효화하여 자동 리패치
        queryClient.invalidateQueries({queryKey:["workspaces-qa"]})
      }
    });
  }

export default useNewWorkspaceMutation;