import type { VectorSettingsBodyType } from '~/api/api';

type VectorDBSettingsProps = {
  onUpdateSettings: (data: VectorSettingsBodyType) => void;
  isLoading: boolean;
  error: Error | null;
  defaultSettings: VectorSettingsBodyType;
};

const VectorDBSettings = ({ 
  onUpdateSettings, 
  isLoading, 
  error, 
  defaultSettings 
}: VectorDBSettingsProps) => {
  
  return (
    <div>
      <h1>벡터 DB 설정</h1>
      <button 
        onClick={() => onUpdateSettings(defaultSettings)}
        disabled={isLoading}
      >
        {isLoading ? '업데이트 중...' : '설정 저장'}
      </button>
      
      {error && (
        <p>에러: {error.message}</p>
      )}
    </div>
  );
};

export default VectorDBSettings;