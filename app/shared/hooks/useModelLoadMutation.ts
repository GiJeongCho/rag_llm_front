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

// 로컬 타입 정의(생성된 클라이언트에 타입/메서드가 없을 때 대응)
type DeleteModelBody = { modelName: string };

export const useModelDeleteMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["admin-llm", "model-delete"],
        mutationFn: async (data: DeleteModelBody) => {
            // 생성된 메서드가 없는 경우 직접 엔드포인트 호출
            const res = await api.instance.post(`/v1/admin/llm/settings/model-delete`, data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-llm", "model-list"] });
        },
        onError: (error) => {
            console.error("모델 삭제 실패:", error);
        }
    });
};