import React, { useMemo, useState, useEffect } from "react";
import type { ExecuteBodyType, VectorSettingsBodyType, SecurityLevelSingleBodyType } from "~/api/api";
import SecuritySettings from "./SecuritySettings";
import VectorSettings from "./VectorSettings";
import FileOperations from "./FileOperations";
import styles from "./VectorDBSettings.module.scss";
import classNames from "classnames/bind";
import { saveLevelState, loadLevelState, saveLastSecurityService, loadLastSecurityService } from "~/shared/lib/persistUpload";

const cx = classNames.bind(styles);

// NEW: 서버에서 접두사('#' 등)가 빠져 오는 경우를 대비해 표시용 보정
const toPrefixedDisplay = (value: string | string[]) => {
  const tokens = Array.isArray(value)
    ? value
    : String(value || "").split(/\s+/).map(s => s.trim()).filter(Boolean);
  return tokens
    .map(t => (t.startsWith("@") || t.startsWith("#") ? t : `#${t}`))
    .join(" ");
};

// ==== Presentational component only ====
// - Receives handlers/flags via props
// - Holds local form state and emits typed payloads upward

type VectorDBSettingsProps = {
  // actions
  onUpdateSettings: (data: VectorSettingsBodyType) => void;
  onUploadFiles: (files: File[]) => void;
  onExtract: () => void;
  onIngestAll: () => void;
  onVectorSearch: (payload: ExecuteBodyType) => void;
  onSaveSecurity: (service: "doc_gen" | "summary" | "qna", data: SecurityLevelSingleBodyType) => void;
  onUploadSecurityLevelFiles: (payload: { files: File[]; task: 'doc_gen'|'summary'|'qna'; level: string }) => Promise<any> | void;

  // flags
  isSettingsLoading: boolean;
  isUploadingFiles: boolean;
  isExtracting: boolean;
  isIngestingAll: boolean;
  isVectorSearching: boolean;
  isSavingSecurity: boolean;
  isUploadingSecurityFiles: boolean;
  isSecurityReady?: boolean;

  // errors (optional)
  settingsError?: Error | null;
  uploadError?: Error | null;
  uploadSecurityFilesError?: Error | null;
  extractError?: Error | null;
  ingestAllError?: Error | null;
  vectorSearchError?: Error | null;
  securityError?: Error | null;

  // search response (optional)
  searchResults?: any[] | null;
  searchPrompt?: string | null;
  elapsedTime?: number | null;

  // security defaults
  initialSecurity: Record<"doc_gen" | "summary" | "qna", SecurityLevelSingleBodyType>;

  // defaults
  defaultSettings: VectorSettingsBodyType;
};

const VectorDBSettings = ({
  onUpdateSettings,
  onUploadFiles,
  onExtract,
  onIngestAll,
  onVectorSearch,
  onSaveSecurity,
  onUploadSecurityLevelFiles,
  isSettingsLoading,
  isUploadingFiles,
  isExtracting,
  isIngestingAll,
  isVectorSearching,
  isSavingSecurity,
  isUploadingSecurityFiles,
  isSecurityReady,
  settingsError,
  uploadError,
  uploadSecurityFilesError,
  extractError,
  ingestAllError,
  securityError,
  searchResults,
  searchPrompt,
  elapsedTime,
  initialSecurity,
  defaultSettings,
}: VectorDBSettingsProps) => {
  // ---- Settings form ----
  const [embeddingModel, setEmbeddingModel] = useState<string>(
    defaultSettings.embeddingModel ?? "qwen3_0_6b",
  );
  const [searchType, setSearchType] = useState<NonNullable<VectorSettingsBodyType["searchType"]>>(
    (defaultSettings.searchType as any) ?? "hybrid",
  );
  const [chunkSize, setChunkSize] = useState<number>(defaultSettings.chunkSize ?? 512);
  const [overlap, setOverlap] = useState<number>(defaultSettings.overlap ?? 64);

  useEffect(() => {
    setEmbeddingModel(defaultSettings.embeddingModel ?? "qwen3_0_6b");
    setSearchType((defaultSettings.searchType as any) ?? "hybrid");
    setChunkSize(defaultSettings.chunkSize ?? 512);
    setOverlap(defaultSettings.overlap ?? 64);
  }, [
    defaultSettings.embeddingModel,
    defaultSettings.searchType,
    defaultSettings.chunkSize,
    defaultSettings.overlap,
  ]);

  // ---- Upload form ----
  const [files, setFiles] = useState<File[]>([]);

  // ---- Security form ----
  const [service, setService] = useState<"doc_gen" | "summary" | "qna">("doc_gen");
  const [maxLevel, setMaxLevel] = useState<number>(3);
  const [levelInputs, setLevelInputs] = useState<Record<string, string>>(
    (() => {
      const levels = initialSecurity?.doc_gen?.levels;
      if (!levels) return { "1": "", "2": "", "3": "" };

      const result: Record<string, string> = {};
      for (const [key, value] of Object.entries(levels)) {
        result[key] = toPrefixedDisplay(value);
      }
      return { "1": result["1"] ?? "", "2": result["2"] ?? "", "3": result["3"] ?? "" };
    })(),
  );
  const [levelFiles, setLevelFiles] = useState<Record<string, File | null>>({
    "1": null,
    "2": null,
    "3": null,
  });
  type LevelUploadState = 'idle' | 'uploading' | 'success' | 'error';
  const [levelUploadState, setLevelUploadState] = useState<Record<string, LevelUploadState>>({
    "1": "idle",
    "2": "idle",
    "3": "idle",
  });
  const setLevelStatus = (key: string, status: LevelUploadState) => {
    setLevelUploadState(prev => ({ ...prev, [key]: status }));
  };

  useEffect(() => {
    // Always enforce 3 levels regardless of server value
    setMaxLevel(3);
    const cfg = initialSecurity?.[service];
    const target = cfg?.levels ?? {};

    const base: Record<string, string> = {};
    for (const [key, value] of Object.entries(target)) {
      base[key] = toPrefixedDisplay(value);
    }

    setLevelInputs({
      "1": base["1"] ?? "",
      "2": base["2"] ?? "",
      "3": base["3"] ?? "",
    });
  }, [service, initialSecurity]);

  // 마지막 선택 서비스 복원
  useEffect(() => {
    const last = loadLastSecurityService();
    if (last && last !== service) {
      setService(last);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    saveLastSecurityService(service);
  }, [service]);

  // 보안 키워드 업로드 상태/파일명 로컬 저장 복원
  useEffect(() => {
    const { state, fileNames } = loadLevelState(service);
    setLevelUploadState(state);
    setLevelFiles({
      "1": fileNames["1"] ? new File([""], fileNames["1"] as string) : null,
      "2": fileNames["2"] ? new File([""], fileNames["2"] as string) : null,
      "3": fileNames["3"] ? new File([""], fileNames["3"] as string) : null,
    });
  }, [service]);
  useEffect(() => {
    const fileNames = {
      "1": levelFiles["1"]?.name ?? null,
      "2": levelFiles["2"]?.name ?? null,
      "3": levelFiles["3"]?.name ?? null,
    };
    saveLevelState(service, levelUploadState, fileNames);
  }, [service, levelUploadState, levelFiles]);
  // ---- Search form ----
  const [question, setQuestion] = useState<string>("");
  const [topK, setTopK] = useState<number>(5);
  const [securityLevel, setSecurityLevel] = useState<number>(1);
  const [taskType, setTaskType] = useState<ExecuteBodyType["taskType"]>("qna");
  const [searchMode, setSearchMode] = useState<NonNullable<ExecuteBodyType["searchMode"]>>("hybrid");
  const [sourceFilterText, setSourceFilterText] = useState<string>("");

  const sourceFilter = useMemo(() => {
    const trimmed = sourceFilterText.trim();
    if (!trimmed) return undefined;
    return trimmed.split(/[\s,]+/).filter(Boolean);
  }, [sourceFilterText]);

  // ---- Handlers for child components ----
  const handleSaveSettings = () => {
    onUpdateSettings({ embeddingModel, searchType, chunkSize, overlap });
  };

  const handleUploadFiles = (filesToUpload: File[]) => {
    if (!filesToUpload.length) return;
    onUploadFiles(filesToUpload);
  };

// app/features/Admin/VectorDB/VectorDBSetting/VectorDBSettings.tsx 내 handleSaveSecurity
const handleSaveSecurity = () => {
  const toTokens = (raw: string): string[] => {
    return (raw || "")
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  };

  onSaveSecurity(service, {
    maxLevel: 3,
    levels: {
      "1": toTokens(levelInputs["1"]),
      "2": toTokens(levelInputs["2"]),
      "3": toTokens(levelInputs["3"]),
    },
  });
};;;

  const handleSearch = () => {
    if (!question.trim()) return;
    const payload: ExecuteBodyType = {
      question,
      topK,
      securityLevel,
      taskType,
      searchMode,
      ...(sourceFilter ? { sourceFilter } : {}),
    };
    onVectorSearch(payload);
  };

  const handleLevelInputChange = (key: string, value: string) => {
    setLevelInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleLevelFileChange = (key: string, file: File | null) => {
    setLevelFiles((prev) => {
      const next = { ...prev, [key]: file };
      const fileNames = {
        "1": next["1"]?.name ?? null,
        "2": next["2"]?.name ?? null,
        "3": next["3"]?.name ?? null,
      };
      saveLevelState(service, levelUploadState, fileNames);
      return next;
    });
  };

  const handleAddKeywordsFromFile = (key: string) => {
    const file = levelFiles[key];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        // 파일 내용을 공백으로 분리하여 키워드로 변환
        const keywords = content
          .split(/\s+/)
          .map(s => s.trim())
          .filter(Boolean)
          .join(" ");
        
        // 기존 키워드에 추가 (공백으로 구분)
        const current = levelInputs[key] || "";
        const combined = current ? `${current} ${keywords}` : keywords;
        setLevelInputs((prev) => ({ ...prev, [key]: combined }));
        
        // 파일 선택 해제
        setLevelFiles((prev) => ({ ...prev, [key]: null }));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className={cx("container")}>
      <h1 className={cx("title")}>보안설정 및 벡터DB 저장</h1>
      <p className={cx("title_desc")}>파일 저장시 <span>“파일명_날짜.확장자”</span> 형태로 저장하는 것을 추천드립니다.</p>

      <div className={cx("mainContent")}>
        <div className={cx("leftSection")}>
          <SecuritySettings
            service={service}
            onServiceChange={setService}
            maxLevel={maxLevel}
            levelInputs={levelInputs}
            onLevelInputChange={handleLevelInputChange}
            onSaveSecurity={handleSaveSecurity}
            isSavingSecurity={isSavingSecurity}
            isSecurityReady={isSecurityReady}
            securityError={securityError}
            levelFiles={levelFiles}
            onLevelFileChange={handleLevelFileChange}
            levelUploadState={levelUploadState}
            onAddKeywordsFromFile={(key) => {
              const file = levelFiles[key];
              if (file) {
                const name = String(file.name || '').toLowerCase();
                const isText = name.endsWith('.txt') || name.endsWith('.csv');
                // 상태: uploading 즉시 저장
                const nextState = { ...levelUploadState, [key]: 'uploading' as const };
                const curFileNames = {
                  "1": levelFiles["1"]?.name ?? null,
                  "2": levelFiles["2"]?.name ?? null,
                  "3": levelFiles["3"]?.name ?? null,
                };
                setLevelUploadState(nextState);
                saveLevelState(service, nextState, curFileNames);

                const maybePromise = onUploadSecurityLevelFiles({ files: [file], task: service, level: key });
                const finalizeSuccess = () => {
                  if (isText) {
                    handleAddKeywordsFromFile(key);
                  }
                  const clearedFiles = { ...levelFiles, [key]: null };
                  setLevelFiles(clearedFiles);
                  const namesAfter = {
                    "1": clearedFiles["1"]?.name ?? null,
                    "2": clearedFiles["2"]?.name ?? null,
                    "3": clearedFiles["3"]?.name ?? null,
                  };
                  const successState = { ...nextState, [key]: 'success' as const };
                  setLevelUploadState(successState);
                  saveLevelState(service, successState, namesAfter);
                };
                const finalizeError = () => {
                  const errorState = { ...nextState, [key]: 'error' as const };
                  setLevelUploadState(errorState);
                  saveLevelState(service, errorState, curFileNames);
                };

                if (maybePromise && typeof (maybePromise as any).then === 'function') {
                  (maybePromise as Promise<any>).then(finalizeSuccess).catch(finalizeError);
                } else {
                  // 비동기 반환이 아닐 경우 낙관적 성공 처리
                  finalizeSuccess();
                }
              }
            }}
          />
        </div>

        <div className={cx("rightSection")}>
          <VectorSettings
            embeddingModel={embeddingModel}
            onEmbeddingModelChange={setEmbeddingModel}
            searchType={searchType}
            onSearchTypeChange={setSearchType}
            chunkSize={chunkSize}
            onChunkSizeChange={setChunkSize}
            overlap={overlap}
            onOverlapChange={setOverlap}
            onSaveSettings={handleSaveSettings}
            isSettingsLoading={isSettingsLoading}
            settingsError={settingsError}
          />

          <div className={cx("uploadSectio")}>
            <h2 className={cx("sectionTitle")}>파일 업로드</h2>
            <FileOperations
              files={files}
              onFilesChange={setFiles}
              onUploadFiles={handleUploadFiles}
              onExtract={onExtract}
              onIngestAll={onIngestAll}
              isUploadingFiles={isUploadingFiles}
              isExtracting={isExtracting}
              isIngestingAll={isIngestingAll}
              uploadError={uploadError}
              extractError={extractError}
              ingestAllError={ingestAllError}
            />
          </div>
        </div>
      </div>

    </div>
  );
};

export default VectorDBSettings;