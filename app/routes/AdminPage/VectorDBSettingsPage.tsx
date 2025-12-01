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
    mutationFn: () => api.v1.ragDeleteDbEndpointV1AdminVectorDeleteAllCollectionsPost(),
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
    // 과도한 재조회 방지: 포커스/마운트 시 자동 재조회 비활성화, 60초간 신선 처리
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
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
    // api.v1.overrideLevelsUploadFormV1AdminVectorOverrideLevelsUploadPost({ files, tasks: task, level_for_tasks: level, qna_level: "", summary_level: "", doc_gen_level: "" }).then(r => r.data)
  },
  onSuccess: (res) => {
    console.log("보안 키워드 파일 업로드 성공:", res.data);
  },
  onError: (err) => {
    console.error("보안 키워드 파일 업로드 실패:", err);
  },
});



   // 파일 업로드(통합 인제스트 호출로 변경)
   const {
    mutate: uploadFiles,
    isPending: isUploadingFiles,
    error: uploadError,
  } = useMutation({
    mutationFn: async (files: File[]) => {
      console.log("업로드할 파일들:", files.map(f => ({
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
      console.log("통합 인제스트 시작:", new Date().toISOString());

      // 통합 API: 업로드+추출+인제스트
      const res = await api.v1.ragFullIngestV1AdminVectorFullIngestPost({ files });

      const endTime = Date.now();
      console.log("통합 인제스트 완료:", new Date().toISOString());
      console.log("총 소요시간:", (endTime - startTime) / 1000, "초");
      console.log("응답:", res.data);
      return res;
    },
    onSuccess: (res) => {
      const d = res.data as any;
      console.log("통합 인제스트 성공:", d);
      alert(`모든 파일이 벡터 DB에 업로드되었습니다. (${d?.inserted_chunks ?? "?"}개 청크 삽입)`);

      // 파일 목록 새로고침
      if ((window as any).refreshVectorFiles) {
        (window as any).refreshVectorFiles();
      }

      // UI 진행단계 유지를 위해 추출 단계 트리거(서버 호출 없음, 짧은 대기만)
      extract();
    },
    onError: (error) => {
      console.error("통합 인제스트 실패:", error);
    },
  });

  // PDF 추출(서버 호출 제거: 단계 표시만 짧게 유지)
  const {
    mutate: extract,
    isPending: isExtracting,
    error: extractError,
  } = useMutation({
    mutationFn: async () => {
      console.log("UI 추출 단계 표시 시작");
      await new Promise((r) => setTimeout(r, 150)); // 짧은 단계 전환
      console.log("UI 추출 단계 표시 종료");
      return { ok: true };
    },
    onSuccess: () => {
      // UI 진행단계 유지를 위해 인제스트 단계 트리거(서버 호출 없음, 짧은 대기만)
      uploadAll();
    },
    onError: (error) => {
      console.error("UI 추출 단계 표시 실패:", error);
    },
  });

  // 인제스트(서버 호출 제거: 단계 표시만 짧게 유지)
  const {
    mutate: uploadAll,
    isPending: isIngestingAll,
    error: ingestAllError,
  } = useMutation({
    mutationFn: async () => {
      console.log("UI 인제스트 단계 표시 시작");
      await new Promise((r) => setTimeout(r, 150)); // 짧은 단계 전환
      console.log("UI 인제스트 단계 표시 종료");
      return { ok: true };
    },
    onSuccess: () => {
      // 실제 알림/리프레시는 업로드(onSuccess)에서 처리됨
    },
    onError: (error) => {
      console.error("UI 인제스트 단계 표시 실패:", error);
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
      onUploadFiles={uploadFiles}
      onExtract={extract}
      onIngestAll={uploadAll}
      onVectorSearch={vectorSearch}
      onSaveSecurity={(service, data) => saveSecurityOne({ service, data })}
      onUploadSecurityLevelFiles={(files) => uploadSecurityLevelFiles(files)}
      isSettingsLoading={isSettingsLoading || isDeletingVectors}
      isUploadingFiles={isUploadingFiles}
      isExtracting={isExtracting}
      isIngestingAll={isIngestingAll}
      isVectorSearching={isVectorSearching}
      isSavingSecurity={isSavingSecurity}
      isUploadingSecurityFiles={isUploadingSecurityFiles}
      isSecurityReady={!!securityLevelsData}
      settingsError={settingsError as Error | null}
      uploadError={uploadError as Error | null}
      uploadSecurityFilesError={uploadSecurityFilesError as Error | null}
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