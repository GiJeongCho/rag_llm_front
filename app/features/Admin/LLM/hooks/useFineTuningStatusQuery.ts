import { keepPreviousData, useQuery } from "@tanstack/react-query";
import api from "~/api";

export type FineTuningStatus = {
  jobId?: string;
  status?: string;
  progress?: number; // 0-100
  [key: string]: any;
};

export const useFineTuningStatusQuery = (jobId?: string, category?: string) => {
  return useQuery({
    queryKey: ["admin-llm", "fine-tuning", "status", category || "qna", jobId || "none"],
    meta: { suppressGlobalLoading: true },
    queryFn: async () => {
      if (!jobId) return null as any;
      const res = await api.v1.readFineTuningStatusV1AdminLlmFineTuningGet({ jobId, category: category || "qna" });
      const raw = res.data as any;
      const status = String(raw?.status || "").toLowerCase();

      let progress: number | undefined = undefined;
      const clamp = (n: number) => Math.max(0, Math.min(100, n));

      if (typeof raw?.learningProgress === "number") {
        progress = clamp(raw.learningProgress);
      }
      if (typeof raw?.saveProgress === "number" && (status.includes("save") || status.includes("upload"))) {
        progress = clamp(raw.saveProgress);
      }

      if (progress === undefined) {
        if (typeof raw?.progress === "number") progress = clamp(raw.progress);
        else if (typeof raw?.percentage === "number") progress = clamp(raw.percentage);
        else if (typeof raw?.percent === "number") progress = clamp(raw.percent);
        else if (typeof raw?.progress === "string") {
          const m = raw.progress.match(/\d+/);
          if (m) progress = clamp(Number(m[0]));
        }
      }

      if (status === "queued" && (progress === undefined || Number.isNaN(progress))) {
        progress = 0;
      }

      if (["done","finished","complete","completed","success","succeeded"].some((k) => status.includes(k))) {
        progress = 100;
      }

      return { status: raw?.status, progress, jobId: raw?.jobId } as FineTuningStatus;
    },
    enabled: !!jobId,
    placeholderData: keepPreviousData,
    refetchInterval: (query) => {
      const data = query.state.data as FineTuningStatus | null;
      if (!data) return 3000;
      const status = String(data.status || "").toLowerCase();
      const progress = typeof data.progress === "number" ? data.progress : undefined;
      const doneByStatus = ["done","finished","complete","completed","success","succeeded","error","failed","canceled","cancelled"].some((k) => status.includes(k));
      const doneByProgress = typeof progress === "number" && progress >= 100;
      return doneByStatus || doneByProgress ? false : 3000;
    },
    refetchOnWindowFocus: false,
  });
};


