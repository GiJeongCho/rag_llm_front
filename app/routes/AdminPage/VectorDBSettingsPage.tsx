import { useParams } from "react-router";
import { useMutation } from "@tanstack/react-query";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSettings";
import useVectorSettingMutation from "~/features/Admin/hooks/useVectorDBSettingMutation";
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
  // TODO 파라미터 가드 - 현재는 관리자 페이지라서 불필요하지만 권한 체크가 필요할 수 있음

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
    mutationFn: (data: PDFExtractRequestType) =>
      api.v1.ragExtractEndpointV1AdminVectorExtractPost(data),
    onSuccess: () => {
      alert("PDF 추출이 완료되었습니다.");
    },
    onError: (error) => {
      console.error("PDF 추출 실패:", error);
      alert("PDF 추출에 실패했습니다.");
    },
  });

  // 벡터 DB 업로드 훅 - 추출된 모든 텍스트를 임베딩하여 벡터 DB에 저장
  const {
    mutate: uploadAll,
    isPending: isUploadingAll,
    error: uploadAllError,
  } = useMutation({
    mutationFn: () => api.instance.post("/v1/admin/vector/upload-all"),
    onSuccess: (response) => {
      const data = response.data;
      alert(
        `모든 파일이 벡터 DB에 업로드되었습니다. (${data.inserted_chunks}개 청크 삽입)`
      );
    },
    onError: (error) => {
      console.error("벡터 DB 업로드 실패:", error);
      alert("벡터 DB 업로드에 실패했습니다.");
    },
  });

  // 벡터 검색 훅 - 사용자 질의를 받아 벡터 검색 및 스니펫 반환 (새로운 execute API)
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
      settingsError={settingsError}
      pdfExtractError={pdfExtractError}
      uploadAllError={uploadAllError}
      vectorSearchError={vectorSearchError}
      searchResults={searchResults?.data?.hits || null}
      searchPrompt={searchResults?.data?.prompt || null}
      elapsedTime={searchResults?.data?.elapsed_sec || null}
      defaultSettings={defaultSettings}
    />
  );
};

export default VectorDBSettingsPage;
