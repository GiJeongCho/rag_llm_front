import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSetting/VectorDBSettings";
import api from "~/api";
import type { VectorSettingsBodyType, ExecuteBodyType, SecurityLevelSingleBodyType } from "~/api/api";
import useVectorSettingMutation from "~/features/Admin/hooks/useVectorDBSettingMutation";

const VectorDBSettingsPage = () => {
  // 보안 레벨 조회
  const { data: securityLevelsData } = useQuery({
    queryKey: ["security-levels"],
    queryFn: () =>
      api.v1
        .getSecurityLevelsV1AdminVectorSecurityLevelsGet()
        .then((r) => r.data),
  });

  // 벡터 기본 설정 조회
  const { data: vectorSettingsData } = useQuery({
    queryKey: ["vector-settings"],
    queryFn: () => api.v1.readVectorSettingsV1AdminVectorSettingsGet().then(r => r.data),
  });

  // 벡터 설정 저장
  const {
    mutate: updateSettings,
    isPending: isSettingsLoading,
    error: settingsError,
  } = useVectorSettingMutation();

  // 파일 업로드
  const {
    mutate: uploadFiles,
    isPending: isUploadingFiles,
    error: uploadError,
  } = useMutation({
    mutationFn: async (files: File[]) => {
      const res = await api.v1.uploadRawFileV1AdminVectorUploadFilePost({ files } as any);
      return res;
    },
  });

  // PDF 추출
  const {
    mutate: extract,
    isPending: isExtracting,
    error: extractError,
  } = useMutation({
    mutationFn: async () => api.v1.ragExtractEndpointV1AdminVectorExtractPost(),
  });

  // 인제스트(전체 업로드)
  const {
    mutate: uploadAll,
    isPending: isIngestingAll,
    error: ingestAllError,
  } = useMutation({
    mutationFn: async () => api.v1.ragIngestEndpointV1AdminVectorUploadAllPost(),
    onSuccess: (res) => {
      const d = res.data as any;
      alert(`모든 파일이 벡터 DB에 업로드되었습니다. (${d?.inserted_chunks ?? "?"}개 청크 삽입)`);
    },
  });

  // 보안 레벨 저장(단일 작업유형)
  const {
    mutate: saveSecurityOne,
    isPending: isSavingSecurity,
    error: securityError,
  } = useMutation({
    mutationFn: (payload: {
      service: "doc_gen" | "summary" | "qna";
      data: SecurityLevelSingleBodyType;
    }) =>
      api.v1.setSecurityLevelsOneV1AdminVectorSecurityLevelsTaskTypePost(
        payload.service,
        payload.data
      ),
  });

  // 관리자 검색
  const {
    mutate: vectorSearch,
    isPending: isVectorSearching,
    error: vectorSearchError,
    data: searchRes,
  } = useMutation({
    mutationFn: (body: ExecuteBodyType) =>
      api.v1.ragSearchEndpointV1AdminVectorExecutePost(body),
  });

  // default 설정값
  const defaultSettings: VectorSettingsBodyType = {
    embeddingModel: vectorSettingsData?.embeddingModel ?? "qwen3_0_6b",
    searchType: (vectorSettingsData?.searchType as any) ?? "hybrid",
    chunkSize: vectorSettingsData?.chunkSize ?? 512,
    overlap: vectorSettingsData?.overlap ?? 64,
  };

  // 초기 보안 레벨 normalize
  const initialSecurity = useMemo(() => {
    const normalize = (cfg?: SecurityLevelSingleBodyType): SecurityLevelSingleBodyType => {
      const levels = cfg?.levels ?? {};
      return {
        maxLevel: 3,
        levels,
      };
    };
    return {
      doc_gen: normalize(securityLevelsData?.doc_gen),
      summary: normalize(securityLevelsData?.summary),
      qna: normalize(securityLevelsData?.qna),
    };
  }, [securityLevelsData]);

  return (
    <VectorDBSettings
      onUpdateSettings={updateSettings}
      onUploadFiles={uploadFiles}
      onExtract={extract}
      onIngestAll={uploadAll}
      onVectorSearch={vectorSearch}
      onSaveSecurity={(service, data) => saveSecurityOne({ service, data })}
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
      initialSecurity={initialSecurity}
      defaultSettings={defaultSettings}
    />
  );
};

export default VectorDBSettingsPage;