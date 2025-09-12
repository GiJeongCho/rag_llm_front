import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSetting/VectorDBSettings";
import api from "~/api";
import type { VectorSettingsBodyType, PDFExtractRequestType } from "~/api/api";

// 벡터 검색 실행 요청 타입 (새로운 API 스펙)
type VectorExecuteRequestType = {
  question: string;
  topK: number;
  securityLevel: number;
  model: "bge" | "qwen0.4b" | "qwen4b";
};

const VectorDBSettingsPage = () => {
  const lastSecurityBodyRef = useRef<any>(null);
  // Read current security levels
  const { data: securityLevelsData } = useQuery({
    queryKey: ["security-levels"],
    queryFn: () =>
      api.v1
        .getSecurityLevelsV1AdminVectorSecurityLevelsGet()
        .then((r) => r.data),
  });

  // 벡터 설정 업데이트 훅 - 임베딩 모델/검색 타입 변경
  const {
    mutate: updateSettings,
    isPending: isSettingsLoading,
    error: settingsError,
  } = useVectorSettingMutation();

  // PDF 추출 훅 - 디렉토리에서 PDF 파일들을 추출하여 텍스트로 변환
  const {
    mutate: extractPDF,
    isPending: isPDFExtracting,
    error: pdfExtractError,
  } = useMutation({
    mutationFn: async (files: File[]) => {
      console.log("파일 업로드 API 호출:", files.map(f => f.name));
      const result = await api.v1.uploadRawFileV1AdminVectorUploadFilePost({ files } as any);
      console.log("파일 업로드 API 응답:", result);
      return result;
    },
    onSuccess: (result) => {
      console.log("파일 업로드 성공:", result);
      alert("파일 업로드 완료");
    },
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
    mutationFn: async () => {
      console.log("PDF 추출 API 호출");
      const result = await api.v1.ragExtractEndpointV1AdminVectorExtractPost();
      console.log("PDF 추출 API 응답:", result);
      return result;
    },
    onSuccess: (result) => {
      console.log("PDF 추출 성공:", result);
      alert("PDF 추출이 완료되었습니다.");
    },
    onError: (e) => {
      console.error("PDF 추출 실패:", e);
      alert("PDF 추출에 실패했습니다.");
    },
  });

  // 벡터 DB 업로드 훅 - 추출된 모든 텍스트를 임베딩하여 벡터 DB에 저장
  const {
    mutate: uploadAll,
    isPending: isUploadingAll,
    error: uploadAllError,
  } = useMutation({
    mutationFn: async () => {
      console.log("인제스트 API 호출");
      const result = await api.v1.ragIngestEndpointV1AdminVectorUploadAllPost();
      console.log("인제스트 API 응답:", result);
      return result;
    },
    onSuccess: (res) => {
      console.log("인제스트 성공:", res);
      const d = res.data as any;
      alert(
        `모든 파일이 벡터 DB에 업로드되었습니다. (${data.inserted_chunks}개 청크 삽입)`
      );
    },
    onError: (error) => {
      console.error("벡터 DB 업로드 실패:", error);
      alert("벡터 DB 업로드에 실패했습니다.");
    },
  });

  // 4) 보안 레벨 저장
  const {
    mutate: saveSecurity,
    isPending: isSavingSecurity,
    error: securityError,
  } = useMutation({
    mutationFn: (payload: {
      service: "doc_gen" | "summary" | "qna";
      data: TaskSecurityConfigType;
    }) => {
      // Always send a complete payload. If server data isn't loaded yet, fallback to defaults
      // so we never send undefined keys (prevents 422 on rapid saves after switching service).
      const normalize = (
        cfg?: TaskSecurityConfigType
      ): TaskSecurityConfigType => {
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
        doc_gen:
          payload.service === "doc_gen"
            ? normalize(payload.data)
            : base.doc_gen,
        summary:
          payload.service === "summary"
            ? normalize(payload.data)
            : base.summary,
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
      console.error(
        "보안 설정 저장 실패:",
        e,
        data,
        lastSecurityBodyRef.current
      );
      alert(
        `보안 설정 저장에 실패했습니다.\n${
          detail ?? ""
        }\n\n요청 본문:\n${JSON.stringify(
          lastSecurityBodyRef.current,
          null,
          2
        )}`
      );
    },
  });

  // 5) 검색
  const {
    mutate: vectorSearch,
    isPending: isVectorSearching,
    error: vectorSearchError,
    data: searchResults,
  } = useMutation({
    mutationFn: (searchData: VectorExecuteRequestType) =>
      api.instance.post("/v1/admin/vector/execute", searchData),
    onSuccess: (response) => {
      const data = response.data;
      console.log("벡터 검색 결과:", data); // TODO 응답 타입을 정의해야 함. 현재 any
    },
    onError: (error) => {
      console.error("벡터 검색 실패:", error);
      alert("벡터 검색에 실패했습니다.");
    },
  });

  // TODO 기본 설정값은 실제로는 서버에서 가져와야 함 (현재는 하드코딩)
  const defaultSettings: VectorSettingsBodyType = {
    embeddingModel: "default-model",
    searchType: "semantic",
  };

  // 설정 업데이트 핸들러 - 벡터 설정 변경 시 호출
  const handleUpdateSettings = (data: VectorSettingsBodyType) => {
    updateSettings(data, {
      onSuccess: () => {
        alert("설정이 업데이트되었습니다.");
      },
      onError: () => {
        alert("설정 업데이트에 실패했습니다.");
      },
    });
  };

  // PDF 추출 핸들러 - 디렉토리 경로를 받아 PDF 추출 실행
  const handlePDFExtract = (dirPath: string) => {
    extractPDF({ dir_path: dirPath });
  };

  // 벡터 DB 업로드 핸들러 - 모든 추출된 파일을 벡터 DB에 업로드
  const handleUploadAll = () => {
    uploadAll();
  };

  // 벡터 검색 핸들러 - 검색 질의와 옵션을 받아 벡터 검색 실행
  const handleVectorSearch = (searchData: VectorExecuteRequestType) => {
    vectorSearch(searchData);
  };

  return (
    <VectorDBSettings
      onUpdateSettings={handleUpdateSettings}
      onPDFExtract={handlePDFExtract}
      onUploadAll={handleUploadAll}
      onVectorSearch={handleVectorSearch}
      isSettingsLoading={isSettingsLoading}
      isPDFExtracting={isPDFExtracting}
      isUploadingAll={isUploadingAll}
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
    />
  );
};

export default VectorDBSettingsPage;
