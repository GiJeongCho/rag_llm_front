import { useQueryClient, useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { NewWorkspaceBodyType } from "~/api/api";
import { useNavigate } from "react-router";

const useNewWorkspaceMutation = (category: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["create-new-workspace", category],
    mutationFn: (name: string) => {
      const workspaceData: NewWorkspaceBodyType = {
        name,
        similarityThreshold: 0.25,
        temperature: 0.7,
        chatHistory: 20,
        systemPrompt: "",
        queryRefusalResponse: "There is no information about this topic.",
        chatMode: "chat",
        topN: 4,
      };
      console.log({ workspaceData });
      return api.v1
        .createNewWorkspaceV1WorkspaceNewPost({ category }, workspaceData)
        .then((r) => r.data);
    },

    onSuccess: async (data) => {
      // 워크스페이스 생성 성공 시 관련 쿼리들을 무효화하여 자동 리패치
      queryClient.invalidateQueries({ queryKey: ["workspaces-qa"] });

      // QA 워크스페이스 생성 후 쓰레드 채팅 페이지로 이동
      if (category === "qa") {
        try {
          const slug = data?.workspace?.slug;
          let threadSlug: string | undefined = (data as any)?.workspace
            ?.threads?.[0]?.slug;
          const detail = await api.v1
            .getWorkspaceBySlugV1WorkspaceSlugGet(slug)
            .then((r) => r.data as any);

          const threads = detail?.threads;
          if (Array.isArray(threads) && threads.length > 0) {
            const first = threads[0];
            if (first && typeof first.thread_slug === "string") {
              threadSlug = first.thread_slug;
            }
          }
          if (threadSlug) {
            navigate(`/workspace/${slug}/thread/${threadSlug}/chats`);
          }
        } catch (error) {
          // 이동 실패는 조용히 무시
          console.error(error);
        }
      }
    },
  });
};

export default useNewWorkspaceMutation;
