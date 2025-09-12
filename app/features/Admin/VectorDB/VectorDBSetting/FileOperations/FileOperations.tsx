import React, { useRef, useState } from "react";
import styles from "./FileOperations.module.scss";
import classNames from "classnames/bind";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";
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

  const isLoading = isUploadingFiles || isExtracting || isIngestingAll;

  // Dropzone으로 들어온 파일을 처리: 업로드 → 추출 → 인제스트 순차 실행(+간격)
  const processFiles = (selectedFiles: File[]) => {
    onFilesChange(selectedFiles);
    if (!selectedFiles.length) return;

    console.log("파일 업로드 시작:", selectedFiles.map((f) => f.name));
    onUploadFiles();
    console.log("파일 업로드 요청 전송");

    setTimeout(() => {
      console.log("PDF 추출 시작");
      onExtract();
      console.log("PDF 추출 요청 전송");

      setTimeout(() => {
        console.log("인제스트 시작");
        onIngestAll();
        console.log("인제스트 요청 전송");

        setTimeout(() => {
          console.log("파일 목록 새로고침 시작");
          if ((window as any).refreshVectorFiles) {
            (window as any).refreshVectorFiles();
          }
        }, 2000);
      }, 2000);
    }, 2000);
  };

  return (
    <section className={cx("fileSection")}>
      <Dropzone
        onFiles={processFiles}
        multiple={true}
        accept={{ "application/pdf": [] }}
        activeClassName={cx("drag_active")}
        disabled={isLoading}
      />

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