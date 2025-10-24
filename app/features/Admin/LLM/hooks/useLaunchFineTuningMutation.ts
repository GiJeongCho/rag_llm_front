import { useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { FineTuneRequestType } from "~/api";

export type LaunchResponse = {
  jobId?: string;
  [key: string]: any;
};

export const useLaunchFineTuningMutation = () => {
  return useMutation({
    mutationKey: ["admin-llm", "fine-tuning", "launch"],
    mutationFn: async (args: { data: FineTuneRequestType; category?: string | null; trainSetFile?: File | null; startNow?: boolean; startAt?: string | null }) => {
      const { data, category, trainSetFile, startNow, startAt } = args;
      const normalizeCategory = (c?: string | null) => {
        const s = String(c ?? '').trim().toLowerCase();
        if (s === '문서생성' || s === 'doc_gen') return 'doc_gen';
        if (s === '문서요약' || s === 'summary') return 'summary';
        if (s === '질의응답' || s === 'qna' || s === 'qa') return 'qa';
        return s || undefined;
      };
      const apiCategory = normalizeCategory(category ?? (data as any)?.category);
      // eslint-disable-next-line no-console
      console.log("Fine-tune payload (client):", JSON.parse(JSON.stringify(data)));

      try {
        if (trainSetFile) {
          const formData = new FormData();
          formData.append("trainSet", trainSetFile);
          // 나머지 필드는 텍스트로 전송
          Object.entries(data as Record<string, any>).forEach(([k, v]) => {
            if (v === undefined || v === null) return;
            if (k === "trainSetFile") return; // 파일 업로드 시 문자열 경로는 제외
            if (k === 'category') {
              formData.append('category', String(apiCategory ?? ''));
              return;
            }
            formData.append(k, String(v));
          });
          if (typeof startNow !== "undefined") formData.append("startNow", String(!!startNow));
          if (typeof startAt !== "undefined") formData.append("startAt", startAt ?? "");

          const res = await api.instance.post(
            "/v1/admin/llm/fine-tuning",
            formData,
            {
              headers: { "Content-Type": "multipart/form-data" },
              params: apiCategory ? { category: apiCategory } : undefined,
            }
          );
          return res.data as LaunchResponse;
        }

        // 파일이 없더라도 startNow/startAt을 함께 JSON으로 전송
        const jsonBody: any = { ...data };
        if ((jsonBody as any).category) jsonBody.category = apiCategory;
        if (typeof startNow !== "undefined") jsonBody.startNow = !!startNow;
        if (typeof startAt !== "undefined") jsonBody.startAt = startAt ?? "";

        const res = await api.instance.post(
          "/v1/admin/llm/fine-tuning",
          jsonBody,
          { headers: { "Content-Type": "application/json" }, params: apiCategory ? { category: apiCategory } : undefined }
        );
        return res.data as LaunchResponse;
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error("Fine-tune request failed, server response:", err?.response?.data || err?.message || err);
        throw err;
      }
    },
  });
};


