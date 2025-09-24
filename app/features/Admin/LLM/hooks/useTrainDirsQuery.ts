import { useQuery } from "@tanstack/react-query";
import api from "~/api";

export type TrainDirItem = string;

export const useTrainDirsQuery = (enabled: boolean) => {
  return useQuery({
    queryKey: ["admin-llm", "fine-tuning", "train-dirs"],
    enabled,
    queryFn: async () => {
      try {
        const res = await api.v1.getTrainDirsV1AdminLlmFineTuningTrainDirsGet();
        const data = res.data as any;
        if (Array.isArray(data)) return data as TrainDirItem[];
        if (Array.isArray(data?.items)) return data.items as TrainDirItem[];
        if (Array.isArray(data?.dirs)) return data.dirs as TrainDirItem[];
        return [] as TrainDirItem[];
      } catch (err: any) {
        if (err?.response?.status === 404) {
          // 서버에 엔드포인트가 없으면 조용히 빈 배열 반환
          return [] as TrainDirItem[];
        }
        throw err;
      }
    },
    retry: (failureCount, error: any) => {
      return error?.response?.status !== 404 && failureCount < 2;
    },
    staleTime: 30_000,
  });
};


