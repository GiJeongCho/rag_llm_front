import React, { useMemo, useState, useEffect } from "react";
import type { ExecuteBodyType, VectorSettingsBodyType, TaskSecurityConfigType } from "~/api/api";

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
  onSaveSecurity: (service: "doc_gen" | "summary" | "qna", data: TaskSecurityConfigType) => void;

  // flags
  isSettingsLoading: boolean;
  isUploadingFiles: boolean;
  isExtracting: boolean;
  isIngestingAll: boolean;
  isVectorSearching: boolean;
  isSavingSecurity: boolean;

  // errors (optional)
  settingsError?: Error | null;
  uploadError?: Error | null;
  extractError?: Error | null;
  ingestAllError?: Error | null;
  vectorSearchError?: Error | null;
  securityError?: Error | null;

  // search response (optional)
  searchResults?: any[] | null;
  searchPrompt?: string | null;
  elapsedTime?: number | null;

  // security defaults
  initialSecurity: Record<"doc_gen" | "summary" | "qna", TaskSecurityConfigType>;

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
  isSettingsLoading,
  isUploadingFiles,
  isExtracting,
  isIngestingAll,
  isVectorSearching,
  isSavingSecurity,
  settingsError,
  uploadError,
  extractError,
  ingestAllError,
  vectorSearchError,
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

  // ---- Upload form ----
  const [files, setFiles] = useState<File[]>([]);

  // ---- Security form ----
  const [service, setService] = useState<"doc_gen" | "summary" | "qna">("doc_gen");
  const [maxLevel, setMaxLevel] = useState<number>(initialSecurity?.doc_gen?.maxLevel ?? 3);
  const [levelInputs, setLevelInputs] = useState<Record<string, string>>(
    initialSecurity?.doc_gen?.levels ?? { "1": "", "2": "", "3": "" },
  );

  useEffect(() => {
    const cfg = initialSecurity?.[service];
    setMaxLevel(cfg?.maxLevel ?? 3);
    const base: Record<string, string> = {};
    const target = cfg?.levels ?? {};
    const count = Math.max(1, cfg?.maxLevel ?? 3);
    for (let i = 1; i <= count; i += 1) {
      const key = String(i);
      base[key] = target?.[key] ?? "";
    }
    setLevelInputs(base);
  }, [service, initialSecurity]);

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

  // ---- Label helpers (avoid ternary in JSX) ----
  const getSaveLabel = () => {
    if (isSettingsLoading) return "저장 중...";
    return "설정 저장";
  };
  const getUploadLabel = () => {
    if (isUploadingFiles) return "업로드 중...";
    return "파일 업로드";
  };
  const getExtractLabel = () => {
    if (isExtracting) return "추출 중...";
    return "PDF 추출 실행";
  };
  const getIngestAllLabel = () => {
    if (isIngestingAll) return "인제스트 중...";
    return "전체 인제스트 실행";
  };
  const getSearchLabel = () => {
    if (isVectorSearching) return "검색 중...";
    return "검색 실행";
  };
  const getSecuritySaveLabel = () => {
    if (isSavingSecurity) return "저장 중...";
    return "보안 설정 저장";
  };

  // ---- Handlers ----
  const handleSaveSettings = () => {
    onUpdateSettings({ embeddingModel, searchType, chunkSize, overlap });
  };

  const handleUploadFiles = () => {
    if (!files.length) return;
    onUploadFiles(files);
  };

  const handleSaveSecurity = () => {
    const count = Math.max(1, maxLevel);
    const payloadLevels: Record<string, string> = {};
    for (let i = 1; i <= count; i += 1) {
      const k = String(i);
      payloadLevels[k] = levelInputs[k] ?? "";
    }
    onSaveSecurity(service, { maxLevel: count, levels: payloadLevels });
  };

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

  const renderSecurityLevelRows = () => {
    const rows: React.ReactNode[] = [];
    const count = Math.max(1, maxLevel);
    for (let i = 1; i <= count; i += 1) {
      const key = String(i);
      rows.push(
        <div key={key} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12, background: "#fafafa" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <strong>{`level${key}`}</strong>
          </div>
          <div style={{ marginTop: 8 }}>
            <input
              value={levelInputs[key] ?? ""}
              onChange={(e) => setLevelInputs((prev) => ({ ...prev, [key]: e.target.value }))}
              placeholder="예: @일반@공개  또는  #키워드 #키워드"
              style={{ width: "100%", padding: 8 }}
            />
          </div>
        </div>,
      );
    }
    return <div style={{ display: "grid", gap: 10 }}>{rows}</div>;
  };

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ marginBottom: 24 }}>벡터 DB 설정</h1>

      {/* Security */}
      <section style={{ marginBottom: 28 }}>
        <h2>보안 설정</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start", marginTop: 8 }}>
          <div style={{ border: "1px solid #e8e8e8", borderRadius: 10, padding: 12 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
              <label style={{ fontWeight: 600 }}>서비스별 설정</label>
              <select value={service} onChange={(e) => setService(e.target.value as any)} style={{ padding: 6 }}>
                <option value="doc_gen">문서생성</option>
                <option value="summary">요약</option>
                <option value="qna">질의응답</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
              <label>최대 레벨</label>
              <input
                type="number"
                min={1}
                value={maxLevel}
                onChange={(e) => setMaxLevel(Number(e.target.value))}
                style={{ width: 80, padding: 6 }}
              />
              <span style={{ color: "#666", fontSize: 12 }}>1부터 {maxLevel}까지 레벨 규칙 편집</span>
            </div>

            {renderSecurityLevelRows()}

            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={handleSaveSecurity} disabled={isSavingSecurity} style={{ padding: "8px 16px" }}>
                {getSecuritySaveLabel()}
              </button>
            </div>
            {securityError && <p style={{ color: "red", marginTop: 8 }}>에러: {securityError.message}</p>}
          </div>

          {/* Right side: Vector DB box placeholder per design (drag/drop area likely lives elsewhere) */}
          <div style={{ border: "2px dashed #b48bf2", borderRadius: 12, minHeight: 260, display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>
            Click to upload or drag and drop
          </div>
        </div>
      </section>

      {/* Settings */}
      <section style={{ marginBottom: 28 }}>
        <h2>설정 업데이트</h2>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
          <label>
            임베딩 모델:&nbsp;
            <select
              value={embeddingModel}
              onChange={(e) => setEmbeddingModel(e.target.value)}
              style={{ width: 240, padding: 6 }}
            >
              <option value="qwen3_4b">qwen3_4b</option>
              <option value="qwen3_0_6b">qwen3_0_6b</option>
              <option value="bge">bge</option>
            </select>
          </label>
          <label>
            검색 방식:&nbsp;
            <select
              value={searchType ?? "hybrid"}
              onChange={(e) => setSearchType(e.target.value as any)}
              style={{ width: 160, padding: 6 }}
            >
              <option value="hybrid">hybrid</option>
              <option value="semantic">semantic</option>
              <option value="bm25">bm25</option>
            </select>
          </label>
          <label>
            chunkSize:&nbsp;
            <input
              type="number"
              min={1}
              value={chunkSize}
              onChange={(e) => setChunkSize(Number(e.target.value))}
              style={{ width: 120, padding: 6 }}
            />
          </label>
          <label>
            overlap:&nbsp;
            <input
              type="number"
              min={0}
              value={overlap}
              onChange={(e) => setOverlap(Number(e.target.value))}
              style={{ width: 120, padding: 6 }}
            />
          </label>
          <button onClick={handleSaveSettings} disabled={isSettingsLoading} style={{ padding: "8px 16px" }}>
            {getSaveLabel()}
          </button>
        </div>
        {settingsError && <p style={{ color: "red", marginTop: 8 }}>에러: {settingsError.message}</p>}
      </section>

      {/* Upload / Extract / Ingest */}
      <section style={{ marginBottom: 28 }}>
        <h2>파일 업로드 · 추출 · 인제스트</h2>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
          <input
            type="file"
            accept="application/pdf"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
          />
          <button onClick={handleUploadFiles} disabled={isUploadingFiles} style={{ padding: "8px 16px" }}>
            {getUploadLabel()}
          </button>
          <button onClick={onExtract} disabled={isExtracting} style={{ padding: "8px 16px" }}>
            {getExtractLabel()}
          </button>
          <button onClick={onIngestAll} disabled={isIngestingAll} style={{ padding: "8px 16px" }}>
            {getIngestAllLabel()}
          </button>
        </div>
        {!!files.length && (
          <div style={{ marginTop: 8, fontSize: 13, color: "#555" }}>
            선택된 파일: {files.map((f) => f.name).join(", ")}
          </div>
        )}
        {uploadError && <p style={{ color: "red", marginTop: 8 }}>업로드 에러: {uploadError.message}</p>}
        {extractError && <p style={{ color: "red", marginTop: 8 }}>추출 에러: {extractError.message}</p>}
        {ingestAllError && <p style={{ color: "red", marginTop: 8 }}>인제스트 에러: {ingestAllError.message}</p>}
      </section>

      {/* Search */}
      <section>
        <h2>벡터 검색</h2>
        <div style={{ marginTop: 8 }}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="예) 부정청탁 내규에 대해 알려줘"
            style={{ width: 560, maxWidth: "100%", padding: 8 }}
          />
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 12 }}>
          <label>
            TopK:&nbsp;
            <input
              type="number"
              min={1}
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              style={{ width: 80, padding: 6 }}
            />
          </label>
          <label>
            Security Level:&nbsp;
            <input
              type="number"
              min={1}
              value={securityLevel}
              onChange={(e) => setSecurityLevel(Number(e.target.value))}
              style={{ width: 80, padding: 6 }}
            />
          </label>
          <label>
            Task Type:&nbsp;
            <select value={taskType} onChange={(e) => setTaskType(e.target.value as any)} style={{ padding: 6 }}>
              <option value="qna">qna</option>
              <option value="doc_gen">doc_gen</option>
              <option value="summary">summary</option>
            </select>
          </label>
          <label>
            Search Mode:&nbsp;
            <select value={searchMode ?? "hybrid"} onChange={(e) => setSearchMode(e.target.value as any)} style={{ padding: 6 }}>
              <option value="hybrid">hybrid</option>
              <option value="semantic">semantic</option>
              <option value="bm25">bm25</option>
            </select>
          </label>
          <label>
            Source Filter(쉼표/공백 구분):&nbsp;
            <input
              value={sourceFilterText}
              onChange={(e) => setSourceFilterText(e.target.value)}
              placeholder="예: 규정, 내규, 2023"
              style={{ width: 360, maxWidth: "100%", padding: 6 }}
            />
          </label>
          <button onClick={handleSearch} disabled={isVectorSearching} style={{ padding: "8px 16px" }}>
            {getSearchLabel()}
          </button>
        </div>
        {vectorSearchError && <p style={{ color: "red", marginTop: 8 }}>검색 에러: {vectorSearchError.message}</p>}

        {searchPrompt && (
          <div style={{ marginTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>검색 결과</h3>
              {typeof elapsedTime === "number" && (
                <span style={{ fontSize: 12, color: "#666" }}>처리시간: {elapsedTime.toFixed(2)}s</span>
              )}
            </div>
            <div
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 16,
                background: "#fafafa",
                marginBottom: 10,
              }}
            >
              <h4 style={{ margin: "0 0 8px" }}>생성된 프롬프트</h4>
              <pre
                style={{
                  margin: 0,
                  whiteSpace: "pre-wrap",
                  fontSize: 13,
                  lineHeight: 1.6,
                  background: "#fff",
                  padding: 12,
                  border: "1px solid #eee",
                  borderRadius: 6,
                  maxHeight: 420,
                  overflowY: "auto",
                }}
              >
                {searchPrompt}
              </pre>
            </div>
            {Array.isArray(searchResults) && (
              <div style={{ fontSize: 13, color: "#555" }}>
                {searchResults.length > 0 ? `관련 문서 ${searchResults.length}개` : "관련 문서 없음"}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default VectorDBSettings;