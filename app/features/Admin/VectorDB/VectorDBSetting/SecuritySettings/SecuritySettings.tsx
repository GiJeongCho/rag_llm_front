// app/features/Admin/VectorDB/VectorDBSetting/SecuritySettings/SecuritySettings.tsx
import React, { useMemo, useState } from "react";
import styles from "./SecuritySettings.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

interface SecuritySettingsProps {
  service: "doc_gen" | "summary" | "qna";
  onServiceChange: (service: "doc_gen" | "summary" | "qna") => void;
  maxLevel: number;
  levelInputs: Record<string, string>;
  onLevelInputChange: (key: string, value: string) => void;
  onSaveSecurity: () => void;
  isSavingSecurity: boolean;
  isSecurityReady?: boolean;
  securityError?: Error | null;
  // 파일 관련 props 추가
  levelFiles: Record<string, File | null>;
  onLevelFileChange: (key: string, file: File | null) => void;
  onAddKeywordsFromFile: (key: string) => void;
  levelUploadState: Record<string, 'idle'|'uploading'|'success'|'error'>;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({
  service,
  onServiceChange,
  maxLevel,
  levelInputs,
  onLevelInputChange,
  onSaveSecurity,
  isSavingSecurity,
  isSecurityReady,
  securityError,
  levelFiles,
  onLevelFileChange,
  onAddKeywordsFromFile,
  levelUploadState,
}) => {
  const [editing, setEditing] = useState<boolean>(true);

  const isAllowedFile = (file: File) => {
    const name = String(file?.name || "").toLowerCase();
    return name.endsWith('.txt') || name.endsWith('.csv') || name.endsWith('.pdf');
  };

  const handleDropFile = (key: string) => (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const dropped = e.dataTransfer?.files?.[0];
    if (!dropped) return;
    if (!isAllowedFile(dropped)) {
      alert('txt 또는 csv 파일만 선택할 수 있습니다.');
      return;
    }
    onLevelFileChange(key, dropped);
  };

  const parseTokens = (raw: string) => {
    const tokens = (raw || "").split(/\s+/).map((s) => s.trim()).filter(Boolean);
    return tokens;
  };

  const isValidTokens = (raw: string) => {
    const tokens = parseTokens(raw);
    if (tokens.length === 0) return false;
    const allPrefixed = tokens.every((t) => t.startsWith("@") || t.startsWith("#"));
    return allPrefixed;
  };

  const canSave = useMemo(() => {
    if (!editing) return false;
    const keys = ["1", "2", "3"];
    const allValid = keys.every((k) => isValidTokens(levelInputs[k] ?? ""));
    return allValid;
  }, [editing, levelInputs]);



  const renderChips = (raw: string, key: string) => {
    const tokens = parseTokens(raw);
    if (tokens.length === 0) return <span className={cx("chipEmpty")}>키워드 없음</span>;

    return (
      <div className={cx("chipsWrap")}>
        <div className={cx("chips")}>
          {tokens.map((t, i) => (
            <span key={`${t}-${i}`} className={cx("chip")}>{t}</span>
          ))}
        </div>
      </div>
    );
  };

  const renderRowContent = (key: string) => {
    if (editing) {
      const value = levelInputs[key] ?? "";
      const invalid = !!value && !isValidTokens(value);
      const selectedFile = levelFiles[key];
      const status = levelUploadState[key];
      const selectedName = String(selectedFile?.name || '').toLowerCase();
      const isPdf = !!selectedFile && selectedName.endsWith('.pdf');

      return (
        <div className={cx("levelInput")}>
          <input
            value={value}
            onChange={(e) => onLevelInputChange(key, e.target.value)}
            placeholder="예: @일반 @공개 또는 #키워드 #키워드"
            className={cx("input", { invalid })}
          />
          {invalid ? (
            <p className={cx("hint")}>모든 키워드는 @ 또는 #로 시작해야 합니다. 공백으로 구분하세요.</p>
          ) : null}

          <div className={cx("fileSection")}>
            <div className={cx("fileInputGroup")}>
              <input
                type="file"
                accept=".txt,.csv,.pdf"
                onChange={(e) => onLevelFileChange(key, e.target.files?.[0] || null)}
                className={cx("fileInput")}
                id={`file-${key}`}
              />
              <label
                htmlFor={`file-${key}`}
                className={cx("fileLabel")}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={handleDropFile(key)}
              >
                {selectedFile ? selectedFile.name : "키워드 파일 선택"}
              </label>
            </div>
            <button
              type="button"
              className={cx("addFromFileButton")}
              onClick={() => onAddKeywordsFromFile(key)}
              disabled={!selectedFile || status === 'uploading'}
            >
              키워드 파일로 추가하기
            </button>
            <div className={cx("statusWrap")}>
              {isPdf && <span className={cx("fileHint")}>txt/csv 자동 추가 가능 (PDF는 업로드만)</span>}
              {status === 'uploading' && <span className={cx("status", "uploading")}>업로드 중입니다. 잠시 기다려주세요.</span>}
              {status === 'success' && <span className={cx("status", "success")}>추가 완료</span>}
              {status === 'error' && <span className={cx("status", "error")}>추가 실패</span>}
            </div>
          </div>
        </div>
      );
    }

    return <div className={cx("levelPreview")}>{renderChips(levelInputs[key] ?? "", key)}</div>;
  };

  const renderSecurityLevelRows = () => {
    const rows: React.ReactNode[] = [];
    const count = Math.max(1, maxLevel);

    for (let i = 1; i <= count; i += 1) {
      const key = String(i);
      rows.push(
        <div key={key} className={cx("levelRow")}>
          <div className={cx("levelHeader")}>
            <strong>{`level${key}`}</strong>
            {/* open 아이콘 제거 */}
          </div>
          {renderRowContent(key)}
        </div>
      );
    }

    return <>{rows}</>;
  };

  const handleClickSave = () => {
    if (!canSave) {
      alert("모든 level의 키워드는 @ 또는 #로 시작해야 합니다.");
      return;
    }
    onSaveSecurity();
    setEditing(false);
  };

  return (
    <section className={cx("securitySection")}>
      <div className={cx("flex")}>
        <h2 className={cx("sectionTitle")}>보안 설정</h2>
        <button
          type="button"
          className={cx("securityEditBtn")}
          onClick={() => setEditing(true)}
        >
          <img src="/edit.svg" alt="edit" />
          키워드 수정&추가
        </button>
      </div>

      <div className={cx("securityGrid")}>
        <div className={cx("securityCard")}>
          <div className={cx("serviceSelector")}>
            <label className={cx("label")}>서비스별 설정</label>
            <select
              value={service}
              onChange={(e) => onServiceChange(e.target.value as any)}
              className={cx("select")}
            >
              <option value="doc_gen">문서생성</option>
              <option value="summary">요약</option>
              <option value="qna">질의응답</option>
            </select>
          </div>

          <div className={cx("levelGrid", { "no-save-button": !editing })}>
            {renderSecurityLevelRows()}
          </div>

          {editing ? (
            <div className={cx("buttonGroup")}>
              <button
                onClick={handleClickSave}
                disabled={isSavingSecurity || !isSecurityReady || !canSave}
                className={cx("saveButton")}
              >
                {isSavingSecurity ? "저장 중..." : "보안 설정 저장"}
              </button>
            </div>
          ) : null}

          {securityError ? (
            <p className={cx("error")}>에러: {securityError.message}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default SecuritySettings;