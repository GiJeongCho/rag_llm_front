import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "~/api";
import type { CreatePromptBodyType } from "~/api/api";

export const useCreatePrompt = (category: string, subtask?: string | null) => {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["admin-llm", "create-prompt", category, subtask ?? null],
    mutationFn: async (data: CreatePromptBodyType) => {
      const res = await api.v1.createPromptRouteV1AdminLlmPromptsPost(
        { category, subtask: subtask ?? null },
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-llm", "prompts", category, subtask ?? null] });
    },
  });
};

export const useListPrompts = (category: string, subtask?: string | null, enabled = true) => {
  return useQuery({
    queryKey: ["admin-llm", "prompts", category, subtask ?? null],
    enabled,
    queryFn: async () => {
      const res = await api.v1.getPromptsV1AdminLlmPromptsGet({ category, subtask: subtask ?? null });
      return res.data;
    },
  });
};

export const useDeletePrompt = (category: string, subtask?: string | null) => {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["admin-llm", "delete-prompt", category, subtask ?? null],
    mutationFn: async (id: number | string) => {
      const res = await api.v1.deletePromptRouteV1AdminLlmPromptsDelete({ id: String(id) });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-llm", "prompts", category, subtask ?? null] });
    },
  });
};


