import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSetting/VectorDBSettings";
import api from "~/api";
import type { VectorSettingsBodyType, ExecuteBodyType, SecurityLevelSingleBodyType } from "~/api/api";
import useVectorSettingMutation from "~/features/Admin/hooks/useVectorDBSettingMutation";
import { updatePipeline, clearPipeline } from "~/shared/lib/persistUpload";

const VectorDBSettingsPage = () => {

  // Milvus 전체 삭제
  const {
    mutateAsync: deleteAllVectors,
    isPending: isDeletingVectors,
  } = useMutation({
    mutationFn: () => api.v1.ragDeleteAdminCollectionEndpointV1AdminVectorDeleteAdminCollectionPost(),
  });


  // 추가: 삭제 후 설정 저장을 순서대로 실행
const updateSettingsWithReset = async (data: VectorSettingsBodyType) => {
  // 1) 전체 삭제
  await deleteAllVectors();

  // 2) 설정 저장 (현재 useVectorSettingMutation는 mutate만 노출되므로 Promise로 감싸 대기)
  await new Promise<void>((resolve, reject) => {
    updateSettings(data, {
      onSuccess: () => resolve(),
      onError: (e) => reject(e),
    });
  });
};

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

 

  // 보안 키워드 파일 업로드 (override-levels-upload)
  const {
    mutate: uploadSecurityLevelFiles,
    isPending: isUploadingSecurityFiles,
    error: uploadSecurityFilesError,
  } = useMutation({
    mutationFn: async (payload: { files: File[]; task: 'doc_gen'|'summary'|'qna'; level: string }) => {
      const { files, task, level } = payload;
      const form = new FormData();
      for (const f of files) {
        form.append("files", f);
      }
      // 필수 값: 서비스/레벨 지정
      form.append("tasks", task);
      form.append("level_for_tasks", level);
      form.append("qna_level", "");
      form.append("summary_level", "");
      form.append("doc_gen_level", "");
      return api.instance.post(`/v1/admin/vector/override-levels-upload`, form);
    },
    onSuccess: (res) => {
      console.log("보안 키워드 파일 업로드 성공:", res.data);
    },
    onError: (err) => {
      console.error("보안 키워드 파일 업로드 실패:", err);
    },
  });

  // 기존 3개 mutation 삭제하고 하나로 통합
  const {
    mutate: uploadAndIngestFiles,
    isPending: isProcessingFiles,
    error: processError,
  } = useMutation({
    mutationFn: async (files: File[]) => {
      console.log("파일 업로드 + 추출 + 인제스트 시작:", files.map(f => ({ 
        name: f.name, 
        size: f.size, 
        type: f.type,
        sizeMB: (f.size / (1024 * 1024)).toFixed(2) + 'MB'
      })));
      
      const largeFiles = files.filter(f => f.size > 5 * 1024 * 1024);
      if (largeFiles.length > 0) {
        console.warn("큰 파일 감지:", largeFiles.map(f => `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)}MB)`));
      }
      
      const startTime = Date.now();
      console.log("전체 프로세스 시작:", new Date().toISOString());
      
      // ✅ 새로운 통합 API 사용
      const res = await api.v1.ragFullIngestV1AdminVectorFullIngestPost({ files });
      
      const totalTime = Date.now();
      console.log("전체 프로세스 완료:", new Date().toISOString());
      console.log("총 소요시간:", (totalTime - startTime) / 1000, "초");
      console.log("응답:", res.data);
      return res;
    },
    onSuccess: (res) => {
      const d = res.data as any;
      console.log("✅ Full Ingest 성공:", d);
      
      // 응답 구조:
      // - uploaded: 업로드된 파일명 배열
      // - extract: { file_count, document_count, processed_doc_ids, ... }
      // - ingest: { inserted_chunks, message }
      
      const uploadedCount = d?.uploaded?.length ?? 0;
      const insertedChunks = d?.ingest?.inserted_chunks ?? 0;
      
      alert(
        `파일 처리 완료!\n` +
        `업로드: ${uploadedCount}개 파일\n` +
        `벡터 DB 삽입: ${insertedChunks}개 청크`
      );
      
      // 파일 목록 새로고침
      if ((window as any).refreshVectorFiles) {
        (window as any).refreshVectorFiles();
      }
    },
    onError: (error) => {
      console.error("❌ Full Ingest 실패:", error);
    },
    onSettled: () => {
      // 성공/실패 상관없이 파이프라인 상태를 마무리하여 로딩 정체 방지
      try {
        updatePipeline({ phase: "completed" });
        clearPipeline();
      } catch {
        // no-op
      }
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
      onUpdateSettings={updateSettingsWithReset}
      onUploadFiles={uploadAndIngestFiles}
      onVectorSearch={vectorSearch}
      onSaveSecurity={(service, data) => saveSecurityOne({ service, data })}
      onUploadSecurityLevelFiles={(files) => uploadSecurityLevelFiles(files)}
      isSettingsLoading={isSettingsLoading || isDeletingVectors}
      isUploadingFiles={isProcessingFiles}
      isVectorSearching={isVectorSearching}
      isSavingSecurity={isSavingSecurity}
      isUploadingSecurityFiles={isUploadingSecurityFiles}
      isSecurityReady={!!securityLevelsData}
      settingsError={settingsError as Error | null}
      uploadError={processError as Error | null}
      uploadSecurityFilesError={uploadSecurityFilesError as Error | null}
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