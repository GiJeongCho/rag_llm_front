import React, { useRef, useState } from "react";
import styles from "./FileOperations.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

interface FileOperationsProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  onUploadFiles: () => void;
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileSelect = async (selectedFiles: File[]) => {
    onFilesChange(selectedFiles);
    // 파일이 선택되면 자동으로 업로드, 추출, 인제스트 실행
    if (selectedFiles.length > 0) {
      console.log("파일 업로드 시작:", selectedFiles.map(f => f.name));
      await onUploadFiles();
      console.log("파일 업로드 완료");
      
      // 업로드 완료 후 추출과 인제스트도 순차적으로 실행
      setTimeout(async () => {
        console.log("PDF 추출 시작");
        await onExtract();
        console.log("PDF 추출 완료");
        
        setTimeout(async () => {
          console.log("인제스트 시작");
          await onIngestAll();
          console.log("인제스트 완료");
          
          // 모든 작업 완료 후 파일 목록 새로고침
          setTimeout(() => {
            console.log("파일 목록 새로고침 시작");
            if ((window as any).refreshVectorFiles) {
              (window as any).refreshVectorFiles();
            }
          }, 2000); // 더 긴 대기 시간!!!!!!
        }, 2000); // 더 긴 대기 시간!!!!
      }, 2000); // 더 긴 대기 시간!!!!
    }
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
    
    const droppedFiles = Array.from(e.dataTransfer.files).filter(file => 
      file.type === "application/pdf"
    );
    
    if (droppedFiles.length > 0) {
      handleFileSelect(droppedFiles);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    handleFileSelect(selectedFiles);
  };

  const isLoading = isUploadingFiles || isExtracting || isIngestingAll;

  return (
    <section className={cx("fileSection")}>
      <div 
        className={cx("dropZone", { 
          dragOver: isDragOver, 
          loading: isLoading 
        })}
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
            <img src="/upload.png" alt="Upload Icon" />
          </div>
          
          <h3 className={cx("dropZoneTitle")}>
            {isLoading ? "처리 중..." : "Click to upload or drag and drop"}
          </h3>
          
          <p className={cx("dropZoneSubtitle")}>
            {isLoading ? "업로드, 추출, 인제스트를 순차적으로 실행 중입니다..." : "supports PDF files"}
          </p>
        </div>
      </div>

      {!!files.length && (
        <div className={cx("fileList")}>
          선택된 파일: {files.map((f) => f.name).join(", ")}
        </div>
      )}

      {uploadError && <p className={cx("error")}>업로드 에러: {uploadError.message}</p>}
      {extractError && <p className={cx("error")}>추출 에러: {extractError.message}</p>}
      {ingestAllError && <p className={cx("error")}>인제스트 에러: {ingestAllError.message}</p>}
    </section>
  );
};

export default FileOperations;
