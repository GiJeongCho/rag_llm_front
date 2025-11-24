import React, { useRef, useState, useEffect } from "react";
import styles from "./FileOperations.module.scss";
import classNamesBind from "classnames/bind";
import api from "~/api";
import type { RoutersAdminManageVatorDBApiDeleteFilesBodyType } from "~/api/api";
import { savePipeline, loadPipeline, updatePipeline, type PersistedVectorPipeline } from "~/shared/lib/persistUpload";

const cx = classNamesBind.bind(styles);

// 파일 상태 타입 정의
type FileStatus = 'pending' | 'processing' | 'completed' | 'error';

interface FileWithStatus {
  file: File;
  status: FileStatus;
  error?: string;
}

interface FileOperationsProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  onUploadFiles: (files: File[]) => void;
  isUploadingFiles: boolean;
  uploadError?: Error | null;
}

const FileOperations: React.FC<FileOperationsProps> = ({
  files,
  onFilesChange,
  onUploadFiles,
  isUploadingFiles,
  uploadError,
}) => {
  const isLoading = isUploadingFiles;
  
  // 파일별 상태 추적
  const [filesWithStatus, setFilesWithStatus] = useState<FileWithStatus[]>([]);

  // 각 단계별로 파일 상태 업데이트 (이전 상태를 고려하여 업데이트)
  useEffect(() => {
    if (isUploadingFiles) {
      updatePipeline({ phase: 'processing' });
      setFilesWithStatus(prev => prev.map(f => {
        if (f.status === 'pending') {
          return { ...f, status: 'processing' as FileStatus };
        }
        return f;
      }));
    }
  }, [isUploadingFiles]);

  // 에러 발생 시 상태 업데이트
  useEffect(() => {
    if (uploadError) {
      updatePipeline({ phase: 'error', error: uploadError.message });
      setFilesWithStatus(prev => prev.map(f => ({ 
        ...f, 
        status: 'error' as FileStatus, 
        error: uploadError.message 
      })));
    }
  }, [uploadError]);

  // 인제스트가 완료되면 완료 상태로 업데이트
  useEffect(() => {
    if (!isUploadingFiles && !uploadError && filesWithStatus.length > 0) {
      const hasProcessing = filesWithStatus.some(f => f.status === 'processing');
      if (hasProcessing) {
        updatePipeline({ phase: 'completed' });
        setFilesWithStatus(prev => prev.map(f => {
          if (f.status === 'processing') {
            return { ...f, status: 'completed' as FileStatus };
          }
          return f;
        }));
      }
    }
  }, [isUploadingFiles, uploadError, filesWithStatus]);

  // Drag & Drop handlers (custom UI)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileSelect = (selectedFiles: File[]) => {
    console.log("선택된 파일들:", selectedFiles);
    
    // PDF 파일만 필터링
    const pdfFiles = selectedFiles.filter(file => file.type === "application/pdf");
    if (pdfFiles.length !== selectedFiles.length) {
      console.warn("PDF가 아닌 파일들이 제외되었습니다:", 
        selectedFiles.filter(file => file.type !== "application/pdf").map(f => f.name));
    }
    
    if (!pdfFiles.length) {
      console.warn("업로드할 PDF 파일이 없습니다.");
      return;
    }
    
    // 파일 상태 초기화 (대기중 상태로 설정)
    const initialFilesWithStatus: FileWithStatus[] = pdfFiles.map(file => ({
      file,
      status: 'pending' as FileStatus
    }));
    setFilesWithStatus(initialFilesWithStatus);
    
    onFilesChange(pdfFiles);
    console.log("업로드 시작"); 
    // 파이프라인 초기 상태 저장
    savePipeline({
      files: pdfFiles.map(f => ({ name: f.name, size: f.size })),
      phase: 'pending',
      startedAt: Date.now(),
    } as PersistedVectorPipeline);
    onUploadFiles(pdfFiles);
  };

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
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === "application/pdf",
    );
    if (droppedFiles.length > 0) handleFileSelect(droppedFiles);
  };
  const handleClick = () => fileInputRef.current?.click();
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    // PDF 파일만 필터링
    const pdfFiles = files.filter(file => file.type === "application/pdf");
    handleFileSelect(pdfFiles);
  };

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
    if (!persisted) return;

    const restored: FileWithStatus[] = (persisted.files || []).map(f => ({
      file: new File([''], f.name),
      status: (persisted.phase as FileStatus) || 'pending',
    }));
    if (restored.length > 0) {
      setFilesWithStatus(restored);
    }
    // ❌ 자동 재개 로직 삭제 (통합 API라서 불필요)
    // if (persisted.phase === 'ingesting' && !isIngestingAll) {
    //   onIngestAll();
    // }
  }, []);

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
          accept="application/pdf"
          multiple
          onChange={handleFileInputChange}
          className={cx("hiddenInput")}
        />

        <div className={cx("dropZoneContent")}> 
          <div className={cx("uploadIcon")}>
            <img src="/upload.svg" alt="Upload Icon" />
          </div>
          <h3 className={cx("dropZoneTitle")}>
            {isLoading ? "처리 중..." : "Click to upload or drag and drop"}
          </h3>
          <p className={cx("dropZoneSubtitle")}> 
            {isLoading
              ? "파일 업로드, 추출, 벡터 DB 저장을 진행 중입니다..." 
              : "supports PDF files"}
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
                {fileWithStatus.status === 'processing' && (
                  <span className={cx("statusDot", "processing")} aria-label="처리중" title="업로드 > 추출 > 벡터 DB 저장 진행중" />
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
          <p>처리 에러: {uploadError.message}</p>
          <p className={cx("errorDetail")}>
            파일 업로드, 추출 또는 벡터 DB 저장에 실패했습니다. 
            파일 형식과 크기를 확인하고 서버 상태를 점검해주세요.
          </p>
        </div>
      )}
    </section>
  );
};

export default FileOperations;