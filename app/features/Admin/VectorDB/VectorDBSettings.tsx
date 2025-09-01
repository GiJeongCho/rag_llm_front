import type { VectorSettingsBodyType } from '~/api/api';

type VectorDBSettingsProps = {
  onUpdateSettings: (data: VectorSettingsBodyType) => void;
  onPDFExtract: (dirPath?: string) => void;
  isSettingsLoading: boolean;
  isPDFExtracting: boolean;
  settingsError: Error | null;
  pdfExtractError: Error | null;
  defaultSettings: VectorSettingsBodyType;
  defaultDirPath: string;
};

const VectorDBSettings = ({ 
  onUpdateSettings, 
  onPDFExtract,
  isSettingsLoading, 
  isPDFExtracting,
  settingsError, 
  pdfExtractError,
  defaultSettings,
  defaultDirPath
}: VectorDBSettingsProps) => {
  
  return (
    <div>
      <h1>벡터 DB 설정</h1>
      
      {/* 벡터 설정 업데이트 */}
      <section>
        <h2>설정 업데이트</h2>
        <button 
          onClick={() => onUpdateSettings(defaultSettings)}
          disabled={isSettingsLoading}
        >
          {isSettingsLoading ? '업데이트 중...' : '설정 저장'}
        </button>
        
        {settingsError && (
          <p style={{color: 'red'}}>에러: {settingsError.message}</p>
        )}
      </section>

      {/* PDF 추출 */}
      <section>
        <h2>PDF 추출</h2>
        <p>기본 경로: {defaultDirPath}</p>
        <button 
          onClick={() => onPDFExtract()}
          disabled={isPDFExtracting}
        >
          {isPDFExtracting ? 'PDF 추출 중...' : 'PDF 추출 시작'}
        </button>
        
        {pdfExtractError && (
          <p style={{color: 'red'}}>PDF 추출 에러: {pdfExtractError.message}</p>
        )}
      </section>
    </div>
  );
};

export default VectorDBSettings;