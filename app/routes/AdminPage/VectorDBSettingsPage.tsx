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

  return (
    <VectorDBSettings
      onUpdateSettings={handleUpdateSettings}
      onPDFExtract={handlePDFExtract}
      isSettingsLoading={isSettingsLoading}
      isPDFExtracting={isPDFExtracting}
      settingsError={settingsError}
      pdfExtractError={pdfExtractError}
      defaultSettings={defaultSettings}
    />
  );
};

export default VectorDBSettingsPage;