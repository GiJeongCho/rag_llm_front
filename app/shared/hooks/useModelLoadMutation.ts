import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";
import type { ModelLoadBodyType } from "~/api";

export const useModelLoadMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["admin-llm", "model-load"],
        mutationFn: async (data: ModelLoadBodyType) => {
            const response = await api.v1.modelLoadV1AdminLlmSettingsModelLoadPost(data);
            return response.data;
        },
        onSuccess: () => {
            // 모델 목록 쿼리들을 무효화하여 최신 상태로 업데이트
            queryClient.invalidateQueries({
                queryKey: ["admin-llm", "model-list"]
            });
        },
        onError: (error) => {
            console.error("모델 로드/언로드 실패:", error);
        }
    });
};

export const useModelUnloadMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["admin-llm", "model-unload"],
        mutationFn: async (data: ModelLoadBodyType) => {
            const response = await api.v1.modelUnloadV1AdminLlmSettingsModelUnloadPost(data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-llm", "model-list"] });
        },
        onError: (error) => {
            console.error("모델 언로드 실패:", error);
        }
    });
};
