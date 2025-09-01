import { useParams } from "react-router";
import { useMutation } from "@tanstack/react-query";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSettings";
import useVectorSettingMutation from "~/features/Admin/hooks/useVectorDBSettingMutation";
import api from "~/api";
import type { VectorSettingsBodyType, PDFExtractRequestType } from "~/api/api";

const VectorDBSettingsPage = () => {
  // 벡터 설정 업데이트 훅
  const {
    mutate: updateSettings,
    isPending: isSettingsLoading,
    error: settingsError,
  } = useVectorSettingMutation();

  // PDF 추출 훅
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

  // 기본 설정값 (실제로는 서버에서 가져와야 함)
  const defaultSettings: VectorSettingsBodyType = {
    embeddingModel: "default-model",
    searchType: "semantic",
  };

  // 설정 업데이트 핸들러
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

  // PDF 추출 핸들러
  const handlePDFExtract = (dirPath: string) => {
    extractPDF({ dir_path: dirPath });
  };

  // 벡터 DB 업로드 훅 (모든 파일)
  const {
    mutate: uploadAll,
    isPending: isUploadingAll,
    error: uploadAllError,
  } = useMutation({
    mutationFn: () => api.v1.ragIngestEndpointV1AdminVectorIngestPost(),
    onSuccess: () => {
      alert("모든 파일이 벡터 DB에 업로드되었습니다.");
    },
    onError: (error) => {
      console.error("벡터 DB 업로드 실패:", error);
      alert("벡터 DB 업로드에 실패했습니다.");
    },
  });

  // 벡터 DB 업로드 핸들러
  const handleUploadAll = () => {
    uploadAll();
  };

  return (
    <VectorDBSettings
      onUpdateSettings={handleUpdateSettings}
      onPDFExtract={handlePDFExtract}
      onUploadAll={handleUploadAll}
      isSettingsLoading={isSettingsLoading}
      isPDFExtracting={isPDFExtracting}
      isUploadingAll={isUploadingAll}
      settingsError={settingsError}
      pdfExtractError={pdfExtractError}
      uploadAllError={uploadAllError}
      defaultSettings={defaultSettings}
    />
  );
};

export default VectorDBSettingsPage;