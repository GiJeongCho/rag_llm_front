import React, { useRef, useState, useEffect } from "react";
import styles from "./FileOperations.module.scss";
import classNamesBind from "classnames/bind";
import api from "~/api";
import type { RoutersAdminManageVatorDBApiDeleteFilesBodyType } from "~/api/api";
import { savePipeline, loadPipeline, updatePipeline, clearPipeline, type PersistedVectorPipeline } from "~/shared/lib/persistUpload";

const cx = classNamesBind.bind(styles);

// 파일 상태 타입 정의
type FileStatus = 'pending' | 'uploading' | 'extracting' | 'ingesting' | 'completed' | 'error';

interface FileWithStatus {
  file: File;
  status: FileStatus;
  error?: string;
}

interface FileOperationsProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  onUploadFiles: (files: File[]) => void;
  onExtract: () => void;
  onIngestAll: () => void;
  isUploadingFiles: boolean;
  isExtracting: boolean;
  isIngestingAll: boolean;
  uploadError?: Error | null;
  extractError?: Error | null;
  ingestAllError?: Error | null;
}

const FileOperations: React.FC<FileOperationsProps> = ({
  files,
  onFilesChange,
  onUploadFiles,
  onExtract,
  onIngestAll,
  isUploadingFiles,
  isExtracting,
  isIngestingAll,
  uploadError,
  extractError,
  ingestAllError,
}) => {
  const isLoading = isUploadingFiles || isExtracting || isIngestingAll;
  
  // 파일별 상태 추적
  const [filesWithStatus, setFilesWithStatus] = useState<FileWithStatus[]>([]);
  

  // 각 단계별로 파일 상태 업데이트 (이전 상태를 고려하여 업데이트)
  useEffect(() => {
    if (isUploadingFiles) {
      updatePipeline({ phase: 'uploading' });
      setFilesWithStatus(prev => prev.map(f => {
        // pending 상태에서만 uploading으로 변경
        if (f.status === 'pending') {
          return { ...f, status: 'uploading' as FileStatus };
        }
        return f;
      }));
    }
  }, [isUploadingFiles]);

  useEffect(() => {
    if (isExtracting) {
      updatePipeline({ phase: 'extracting' });
      setFilesWithStatus(prev => prev.map(f => {
        // uploading 상태에서만 extracting으로 변경
        if (f.status === 'uploading') {
          return { ...f, status: 'extracting' as FileStatus };
        }
        return f;
      }));
    }
  }, [isExtracting]);

  useEffect(() => {
    if (isIngestingAll) {
      updatePipeline({ phase: 'ingesting' });
      setFilesWithStatus(prev => prev.map(f => {
        // extracting 상태에서만 ingesting으로 변경
        if (f.status === 'extracting') {
          return { ...f, status: 'ingesting' as FileStatus };
        }
        return f;
      }));
    }
  }, [isIngestingAll]);

  // 에러 발생 시 상태 업데이트
  useEffect(() => {
    if (uploadError) {
      updatePipeline({ phase: 'error', error: uploadError.message });
      setFilesWithStatus(prev => prev.map(f => ({ ...f, status: 'error' as FileStatus, error: uploadError.message })));
    }
  }, [uploadError]);

  useEffect(() => {
    if (extractError) {
      updatePipeline({ phase: 'error', error: extractError.message });
      setFilesWithStatus(prev => prev.map(f => ({ ...f, status: 'error' as FileStatus, error: extractError.message })));
    }
  }, [extractError]);

  useEffect(() => {
    if (ingestAllError) {
      updatePipeline({ phase: 'error', error: ingestAllError.message });
      setFilesWithStatus(prev => prev.map(f => ({ ...f, status: 'error' as FileStatus, error: ingestAllError.message })));
    }
  }, [ingestAllError]);

  // 인제스트가 실제로 끝난 경우에만 완료 처리
  useEffect(() => {
    if (!initializedRef.current) return;

    const justFinishedIngest = wasIngestingRef.current && !isIngestingAll && !ingestAllError;
    if (justFinishedIngest) {
      updatePipeline({ phase: 'completed' });
      clearPipeline();
      setFilesWithStatus(prev =>
        prev.map(f => (f.status === 'ingesting' ? { ...f, status: 'completed' as FileStatus } : f))
      );
      ingestRequestedRef.current = false; // 안전망 리셋
    }
  }, [isIngestingAll, ingestAllError]);

// 추출이 끝났는데 인제스트가 시작되지 않았다면 안전망으로 한 번만 호출
useEffect(() => {
  if (!initializedRef.current) return;
  const justFinishedExtract = wasExtractingRef.current && !isExtracting && !extractError;

  // 로컬 복구 상황(저장된 파이프라인이 'extracting'이었던 경우)에만 실행
  const persisted = loadPipeline();
  const isRecovery = persisted?.phase === 'extracting';

  if (justFinishedExtract && isRecovery && !isIngestingAll && !ingestAllError && !ingestRequestedRef.current) {
    ingestRequestedRef.current = true;
    onIngestAll();
  }
}, [isExtracting, extractError, isIngestingAll, ingestAllError, onIngestAll]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const initializedRef = useRef(false);
  const wasExtractingRef = useRef(false);
  const wasIngestingRef = useRef(false);
  const ingestRequestedRef = useRef(false);

  const handleFileSelect = (selectedFiles: File[]) => {
    console.log("선택된 파일들:", selectedFiles);

    // 파일 상태 초기화 (대기중 상태로 설정)
    const initialFilesWithStatus: FileWithStatus[] = selectedFiles.map(file => ({
      file,
      status: 'pending' as FileStatus
    }));
    setFilesWithStatus(initialFilesWithStatus);

    onFilesChange(selectedFiles);
    console.log("업로드 시작");
    // 파이프라인 초기 상태 저장
    savePipeline({
      files: selectedFiles.map(f => ({ name: f.name, size: f.size })),
      phase: 'pending',
      startedAt: Date.now(),
    } as PersistedVectorPipeline);
    onUploadFiles(selectedFiles);
  };;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) handleFileSelect(droppedFiles);
  };;
  const handleClick = () => fileInputRef.current?.click();
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFileSelect(files);
  };;

  const removeFile = async (idx: number) => {
    const target = files[idx];
    const next = files.filter((_, i) => i !== idx);
    onFilesChange(next);
    
    // 상태 배열에서도 제거
    setFilesWithStatus(prev => prev.filter((_, i) => i !== idx));
    
    try {
      const body: RoutersAdminManageVatorDBApiDeleteFilesBodyType = { filesToDelete: [target.name] };
      await api.v1.deleteVectorFilesPostV1AdminVectorDeletePost(body);
    } catch (e) {
      console.error("파일 삭제 실패", e);
    }
  };

  // 저장된 파이프라인 상태 복원 및 ingesting 자동 재개
  useEffect(() => {
    const persisted = loadPipeline();
    if (!persisted) {
      initializedRef.current = true;
      return;
    }

    const restored: FileWithStatus[] = (persisted.files || []).map(f => ({
      file: new File([''], f.name),
      status: (persisted.phase as FileStatus) || 'pending',
    }));
    if (restored.length > 0) {
      setFilesWithStatus(restored);
    }

    if (persisted.phase === 'ingesting' && !isIngestingAll) {
      onIngestAll();
    }
    initializedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { wasExtractingRef.current = isExtracting; }, [isExtracting]);
  useEffect(() => { wasIngestingRef.current = isIngestingAll; }, [isIngestingAll]);
  useEffect(() => { if (isIngestingAll) ingestRequestedRef.current = true; }, [isIngestingAll]);

  return (
    <section className={cx("fileSection")}>
      <div
        className={cx("dropZone", { dragOver: isDragOver, loading: isLoading })}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileInputChange}
          className={cx("hiddenInput")}
        />

        <div className={cx("dropZoneContent")}> 
          <div className={cx("uploadIcon")}>
            <img src="/upload.png" alt="Upload Icon" />
          </div>
          <h3 className={cx("dropZoneTitle")}>
            {isLoading ? "처리 중..." : "Click to upload or drag and drop"}
          </h3>
          <p className={cx("dropZoneSubtitle")}> 
            {isLoading
              ? "업로드, 추출, 인제스트를 순차적으로 실행 중입니다..."
              : "supports text files, csvs, spreadsheets, PDF files, and more"}
          </p>
        </div>
      </div>

      {!!filesWithStatus.length && (
        <ul className={cx("fileList")}>
          {filesWithStatus.map((fileWithStatus, idx) => (
            <li key={`${fileWithStatus.file.name}-${idx}`} className={cx("fileItem")}>
              <div className={cx("fileInfo")}>
                <p className={cx("fileName")}>{fileWithStatus.file.name}</p>
                <p className={cx("fileSize")}>
                  {(fileWithStatus.file.size / (1024 * 1024)).toFixed(2)}MB
                </p>
              </div>
              <span className={cx("fileActions")}>
                {fileWithStatus.status === 'pending' && (
                  <span className={cx("statusDot", "pending")} aria-label="대기중" title="업로드 대기중" />
                )}
<<<<<<< Updated upstream
                {fileWithStatus.status === 'uploading' && (
                  <span className={cx("statusDot", "uploading")} aria-label="업로드중" title="파일 업로드중 - 네트워크 전송" />
                )}
                {fileWithStatus.status === 'extracting' && (
                  <span className={cx("statusDot", "extracting")} aria-label="추출중" title="텍스트 추출/파싱중" />
                )}
                {fileWithStatus.status === 'ingesting' && (
                  <span className={cx("statusDot", "ingesting")} aria-label="인제스트중" title="벡터 DB 저장중 - 텍스트를 벡터로 변환하여 저장" />
=======
                {fileWithStatus.status === 'processing' && (
                  <span className={cx("statusDot", "processing")} aria-label="처리중" title="업로드 > 추출 > 벡터 DB 저장 진행중" />

>>>>>>> Stashed changes
                )}
                {fileWithStatus.status === 'completed' && (
                  <span className={cx("statusCheck")} aria-label="완료" title="처리 완료">✓</span>
                )}
                {fileWithStatus.status === 'error' && (
                  <span className={cx("statusError")} aria-label="에러" title={fileWithStatus.error || "처리 실패"}>✗</span>
                )}
                <button
                  type="button"
                  className={cx("removeBtn")}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(idx);
                  }}
                  aria-label="파일 삭제"
                  title="삭제"
                >
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {uploadError && (
        <div className={cx("error")}>
          <p>업로드 에러: {uploadError.message}</p>
          <p className={cx("errorDetail")}>파일 업로드에 실패했습니다. 파일 형식과 크기를 확인해주세요.</p>
        </div>
      )}
      {extractError && (
              <div className={cx("error")}>
              <p>추출 에러: {extractError.message}</p>
              <p className={cx("errorDetail")}>텍스트 추출/파싱에 실패했습니다. 파일이 손상되었거나 암호화되어 있을 수 있습니다.</p>
            </div>
      )}
      {ingestAllError && (
        <div className={cx("error")}>
          <p>인제스트 에러: {ingestAllError.message}</p>
          <p className={cx("errorDetail")}>벡터 DB 저장에 실패했습니다. 서버 상태를 확인해주세요.</p>
        </div>
      )}
    </section>
  );
};

export default FileOperations;