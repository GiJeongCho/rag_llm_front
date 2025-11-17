import { useQuery } from "@tanstack/react-query";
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
    queryFn: async () => {
      if (!jobId) return null as any;
      const res = await api.v1.readFineTuningStatusV1AdminLlmFineTuningGet({ jobId, category: category || "qna" });
      const raw = res.data as any;
      const status = String(raw?.status || "").toLowerCase();

      // 1) 서버 필드 우선 매핑
      let progress: number | undefined = undefined;
      const clamp = (n: number) => Math.max(0, Math.min(100, n));

      if (typeof raw?.learningProgress === "number") {
        progress = clamp(raw.learningProgress);
      }
      if (typeof raw?.saveProgress === "number" && (status.includes("save") || status.includes("upload"))) {
        progress = clamp(raw.saveProgress);
      }

      // 2) 보조 필드(progress/percent/percentage) 처리
      if (progress === undefined) {
        if (typeof raw?.progress === "number") progress = clamp(raw.progress);
        else if (typeof raw?.percentage === "number") progress = clamp(raw.percentage);
        else if (typeof raw?.percent === "number") progress = clamp(raw.percent);
        else if (typeof raw?.progress === "string") {
          const m = raw.progress.match(/\d+/);
          if (m) progress = clamp(Number(m[0]));
        }
      }

      // 3) 큐 대기 상태는 0%로 고정해 시머가 아닌 고정 바 표시
      if (status === "queued" && (progress === undefined || Number.isNaN(progress))) {
        progress = 0;
      }

      // 4) 완료 상태 강제 100%
      if (["done","finished","complete","completed","success","succeeded"].some((k) => status.includes(k))) {
        progress = 100;
      }

      return { ...raw, progress } as FineTuningStatus;
    },
    enabled: !!jobId,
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


