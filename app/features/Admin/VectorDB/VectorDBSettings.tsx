import { useState } from 'react';
import type { VectorSettingsBodyType } from '~/api/api';

type VectorDBSettingsProps = {
  onUpdateSettings: (data: VectorSettingsBodyType) => void;
  onPDFExtract: (dirPath: string) => void;
  onUploadAll: () => void;
  isSettingsLoading: boolean;
  isPDFExtracting: boolean;
  isUploadingAll: boolean;
  settingsError: Error | null;
  pdfExtractError: Error | null;
  uploadAllError: Error | null;
  defaultSettings: VectorSettingsBodyType;
};

const VectorDBSettings = ({ 
  onUpdateSettings, 
  onPDFExtract,
  onUploadAll,
  isSettingsLoading, 
  isPDFExtracting,
  isUploadingAll,
  settingsError, 
  pdfExtractError,
  uploadAllError,
  defaultSettings
}: VectorDBSettingsProps) => {
  
  const [dirPath, setDirPath] = useState('');

  const handlePDFExtractClick = () => {
    if (!dirPath.trim()) {
      alert('경로를 입력해주세요');
      return;
    }
    onPDFExtract(dirPath);
  };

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
        <div>
          <input 
            type="text" 
            value={dirPath}
            onChange={(e) => setDirPath(e.target.value)}
            placeholder="추출할 디렉토리 경로를 입력하세요"
            style={{ width: '400px', marginRight: '10px' }}
          />
          <button 
            onClick={handlePDFExtractClick}
            disabled={isPDFExtracting}
          >
            {isPDFExtracting ? 'PDF 추출 중...' : 'PDF 추출 시작'}
          </button>
        </div>
        
        {pdfExtractError && (
          <p style={{color: 'red'}}>PDF 추출 에러: {pdfExtractError.message}</p>
        )}
      </section>

      {/* 벡터 DB 업로드 */}
      <section>
        <h2>벡터 DB 업로드</h2>
        <p>추출된 모든 텍스트를 임베딩하여 벡터 DB에 저장합니다.</p>
        <button 
          onClick={onUploadAll}
          disabled={isUploadingAll}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: isUploadingAll ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isUploadingAll ? 'not-allowed' : 'pointer'
          }}
        >
          {isUploadingAll ? '업로드 중...' : '모든 파일 벡터 DB에 업로드'}
        </button>
        
        {uploadAllError && (
          <p style={{color: 'red'}}>업로드 에러: {uploadAllError.message}</p>
        )}
      </section>
    </div>
  );
};

export default VectorDBSettings;