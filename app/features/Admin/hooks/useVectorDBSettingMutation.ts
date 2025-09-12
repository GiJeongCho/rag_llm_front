import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";
import type {VectorSettingsBodyType} from "~/api/api";

const useVectorSettingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: VectorSettingsBodyType) => 
        api.v1.updateVectorSettingsV1AdminVectorSettingsPost(data),

    onSuccess: () => {
        // 성공 시 관련 쿼리 무효화 (캐시 갱신)
        queryClient.invalidateQueries({ queryKey: ["vector-settings"] });
    },
    onError: (error) => {
        console.error(error);
    },
  });
}

export { useVectorSettingMutation };
export default useVectorSettingMutation;