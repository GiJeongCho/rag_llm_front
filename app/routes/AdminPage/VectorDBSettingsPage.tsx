import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSettings";
import api from "~/api";
import type { ExecuteBodyType, TaskSecurityConfigType, VectorSettingsBodyType } from "~/api/api";

const VectorDBSettingsPage = () => {
  const lastSecurityBodyRef = useRef<any>(null);
  // Read current security levels
  const { data: securityLevelsData } = useQuery({
    queryKey: ["security-levels"],
    queryFn: () => api.v1.getSecurityLevelsV1AdminVectorSecurityLevelsGet().then(r => r.data),
  });

  // 0) 설정 저장
  const {
    mutate: updateSettings,
    isPending: isSettingsLoading,
    error: settingsError,
  } = useMutation({
    mutationFn: (data: VectorSettingsBodyType) =>
      api.v1.updateVectorSettingsV1AdminVectorSettingsPost(data),
    onSuccess: () => alert("설정이 업데이트되었습니다."),
    onError: (e) => {
      console.error(e);
      alert("설정 업데이트에 실패했습니다.");
    },
  });

  // 1) 파일 업로드
  const {
    mutate: uploadFiles,
    isPending: isUploadingFiles,
    error: uploadError,
  } = useMutation({
    mutationFn: async (files: File[]) => {
      return api.v1.uploadRawFileV1AdminVectorUploadFilePost({ files } as any);
    },
    onSuccess: () => alert("파일 업로드 완료"),
    onError: (e: any) => {
      console.error("파일 업로드 실패:", e);
      alert("파일 업로드에 실패했습니다.");
    },
  });

  // 2) PDF 추출
  const {
    mutate: extract,
    isPending: isExtracting,
    error: extractError,
  } = useMutation({
    mutationFn: () => api.v1.ragExtractEndpointV1AdminVectorExtractPost(),
    onSuccess: () => alert("PDF 추출이 완료되었습니다."),
    onError: (e) => {
      console.error("PDF 추출 실패:", e);
      alert("PDF 추출에 실패했습니다.");
    },
  });

  // 3) 전체 인제스트
  const {
    mutate: ingestAll,
    isPending: isIngestingAll,
    error: ingestAllError,
  } = useMutation({
    mutationFn: () => api.v1.ragIngestEndpointV1AdminVectorUploadAllPost(),
    onSuccess: (res) => {
      const d = res.data as any;
      alert(
        d?.inserted_chunks != null
          ? `인제스트 완료: ${d.inserted_chunks}개 청크`
          : "전체 인제스트 완료",
      );
    },
    onError: (e: any) => {
      console.error("전체 인제스트 실패:", e);
      const errorData = e?.response?.data;
      if (errorData?.detail) alert(`인제스트 실패: ${errorData.detail}`);
      else alert("전체 인제스트에 실패했습니다.");
    },
  });

  // 4) 보안 레벨 저장
  const {
    mutate: saveSecurity,
    isPending: isSavingSecurity,
    error: securityError,
  } = useMutation({
    mutationFn: (payload: { service: "doc_gen" | "summary" | "qna"; data: TaskSecurityConfigType }) => {
      // Always send a complete payload. If server data isn't loaded yet, fallback to defaults
      // so we never send undefined keys (prevents 422 on rapid saves after switching service).
      const normalize = (cfg?: TaskSecurityConfigType): TaskSecurityConfigType => {
        const levels = cfg?.levels ?? {};
        return {
          maxLevel: 3,
          levels: {
            "1": levels["1"] ?? "",
            "2": levels["2"] ?? "",
            "3": levels["3"] ?? "",
          },
        };
      };
      const base = {
        doc_gen: normalize(securityLevelsData?.doc_gen),
        summary: normalize(securityLevelsData?.summary),
        qna: normalize(securityLevelsData?.qna),
      } as Record<"doc_gen" | "summary" | "qna", TaskSecurityConfigType>;
      const body = {
        doc_gen: payload.service === "doc_gen" ? normalize(payload.data) : base.doc_gen,
        summary: payload.service === "summary" ? normalize(payload.data) : base.summary,
        qna: payload.service === "qna" ? normalize(payload.data) : base.qna,
      };
      lastSecurityBodyRef.current = body;
      // Debug: inspect payload to diagnose 422 shape errors
      console.debug("[saveSecurity] request body", body);
      return api.v1.setSecurityLevelsV1AdminVectorSecurityLevelsPost(body);
    },
    onSuccess: () => alert("보안 설정이 저장되었습니다."),
    onError: (e) => {
      const data = (e as any)?.response?.data;
      const detail = data?.detail || data?.message || JSON.stringify(data);
      console.error("보안 설정 저장 실패:", e, data, lastSecurityBodyRef.current);
      alert(`보안 설정 저장에 실패했습니다.\n${detail ?? ""}\n\n요청 본문:\n${JSON.stringify(lastSecurityBodyRef.current, null, 2)}`);
    },
  });

  // 5) 검색
  const {
    mutate: vectorSearch,
    isPending: isVectorSearching,
    error: vectorSearchError,
    data: searchRes,
  } = useMutation({
    mutationFn: (payload: ExecuteBodyType) =>
      api.v1.ragSearchEndpointV1AdminVectorExecutePost(payload),
  });

  const defaultSettings: VectorSettingsBodyType = {
    embeddingModel: "qwen3_0_6b",
    searchType: "hybrid",
    chunkSize: 512,
    overlap: 64,
  };

  const initialSecurity = {
    doc_gen: securityLevelsData?.doc_gen ?? { maxLevel: 3, levels: { "1": "", "2": "", "3": "" } },
    summary: securityLevelsData?.summary ?? { maxLevel: 3, levels: { "1": "", "2": "", "3": "" } },
    qna: securityLevelsData?.qna ?? { maxLevel: 3, levels: { "1": "", "2": "", "3": "" } },
  } as Record<"doc_gen" | "summary" | "qna", TaskSecurityConfigType>;

  return (
    <VectorDBSettings
      onUpdateSettings={updateSettings}
      onUploadFiles={uploadFiles}
      onExtract={extract}
      onIngestAll={ingestAll}
      onVectorSearch={vectorSearch}
      onSaveSecurity={(service, data) => saveSecurity({ service, data })}
      isSettingsLoading={isSettingsLoading}
      isUploadingFiles={isUploadingFiles}
      isExtracting={isExtracting}
      isIngestingAll={isIngestingAll}
      isVectorSearching={isVectorSearching}
      isSavingSecurity={isSavingSecurity}
      isSecurityReady={!!securityLevelsData}
      settingsError={settingsError as Error | null}
      uploadError={uploadError as Error | null}
      extractError={extractError as Error | null}
      ingestAllError={ingestAllError as Error | null}
      vectorSearchError={vectorSearchError as Error | null}
      securityError={securityError as Error | null}
      searchResults={searchRes?.data?.hits || null}
      searchPrompt={searchRes?.data?.prompt || null}
      elapsedTime={searchRes?.data?.elapsed_sec || null}
      defaultSettings={defaultSettings}
      initialSecurity={initialSecurity}
    />
  );
};

export default VectorDBSettingsPage;