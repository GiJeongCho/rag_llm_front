import { useParams } from "react-router";
import useVectorDBSettingMutation from "~/features/Admin/hooks/useVectorDBSettingMutation";
import type { VectorSettingsBodyType } from "~/api/api";
import VectorDBSettings from "~/features/Admin/VectorDB/VectorDBSettings";

const VectorDBSettingsPage = () => {
  const updateSettingsMutation = useVectorDBSettingMutation();

  const settingsData: VectorSettingsBodyType = {
    embeddingModel: "bge",
    searchType: "hybrid"
  };

  const handleUpdateSettings = (formData: VectorSettingsBodyType) => {
    updateSettingsMutation.mutate(formData, {
      onSuccess: () => {
        alert('설정이 업데이트되었습니다!');
      },
      onError: (error) => {
        alert('업데이트 실패: ' + error.message);
      },
    });
  };

  return (
    <VectorDBSettings 
      onUpdateSettings={handleUpdateSettings}
      isLoading={updateSettingsMutation.isPending}
      error={updateSettingsMutation.error}
      defaultSettings={settingsData}
    />
  );
};

export default VectorDBSettingsPage;