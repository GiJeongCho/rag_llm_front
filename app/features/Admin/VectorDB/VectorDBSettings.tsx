import { useState } from "react";
import type { VectorSettingsBodyType } from "~/api/api";

// 벡터 검색 요청 타입 정의 (새로운 API 스펙에 맞춤)
type VectorExecuteRequestType = {
  question: string;
  topK: number;
  securityLevel: number;
  model: "bge" | "qwen0.4b" | "qwen4b";
};

type VectorDBSettingsProps = {
  onUpdateSettings: (data: VectorSettingsBodyType) => void;
  onPDFExtract: (dirPath: string) => void;
  onUploadAll: () => void;
  onVectorSearch: (searchData: VectorExecuteRequestType) => void;
  isSettingsLoading: boolean;
  isPDFExtracting: boolean;
  isUploadingAll: boolean;
  isVectorSearching: boolean;
  isSavingSecurity: boolean;
  isSecurityReady?: boolean;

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
  onPDFExtract,
  onUploadAll,
  onVectorSearch,
  isSettingsLoading,
  isPDFExtracting,
  isUploadingAll,
  isVectorSearching,
  isSavingSecurity,
  isSecurityReady,
  settingsError,
  pdfExtractError,
  uploadAllError,
  vectorSearchError,
  searchResults,
  searchPrompt,
  elapsedTime,
  defaultSettings,
}: VectorDBSettingsProps) => {
  const [dirPath, setDirPath] = useState("");
  const [question, setQuestion] = useState("");
  const [topK, setTopK] = useState(5);
  const [securityLevel, setSecurityLevel] = useState(3);
  const [selectedModel, setSelectedModel] = useState<
    "bge" | "qwen0.4b" | "qwen4b"
  >("bge");

  // ---- Upload form ----
  const [files, setFiles] = useState<File[]>([]);

  // ---- Security form ----
  const [service, setService] = useState<"doc_gen" | "summary" | "qna">("doc_gen");
  const [maxLevel, setMaxLevel] = useState<number>(3);
  const [levelInputs, setLevelInputs] = useState<Record<string, string>>(
    initialSecurity?.doc_gen?.levels ?? { "1": "", "2": "", "3": "" },
  );

  useEffect(() => {
    // Always enforce 3 levels regardless of server value
    setMaxLevel(3);
    const cfg = initialSecurity?.[service];
    const target = cfg?.levels ?? {};
    const base: Record<string, string> = {
      "1": target?.["1"] ?? "",
      "2": target?.["2"] ?? "",
      "3": target?.["3"] ?? "",
    };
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
    const payloadLevels: Record<string, string> = {
      "1": levelInputs["1"] ?? "",
      "2": levelInputs["2"] ?? "",
      "3": levelInputs["3"] ?? "",
    };
    onSaveSecurity(service, { maxLevel: 3, levels: payloadLevels });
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
    <div>
      <h1>벡터 DB 설정</h1>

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

            {renderSecurityLevelRows()}

            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={handleSaveSecurity} disabled={isSavingSecurity || !isSecurityReady} style={{ padding: "8px 16px" }}>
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
        <button
          onClick={() => onUpdateSettings(defaultSettings)}
          disabled={isSettingsLoading}
        >
          {isSettingsLoading ? "업데이트 중..." : "설정 저장"}
        </button>

        {settingsError && (
          <p style={{ color: "red" }}>에러: {settingsError.message}</p>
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
            style={{ width: "400px", marginRight: "10px" }}
          />
          <button onClick={handlePDFExtractClick} disabled={isPDFExtracting}>
            {isPDFExtracting ? "PDF 추출 중..." : "PDF 추출 시작"}
          </button>
        </div>

        {pdfExtractError && (
          <p style={{ color: "red" }}>
            PDF 추출 에러: {pdfExtractError.message}
          </p>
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
            padding: "10px 20px",
            backgroundColor: isUploadingAll ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: isUploadingAll ? "not-allowed" : "pointer",
          }}
        >
          {isUploadingAll ? "업로드 중..." : "모든 파일 벡터 DB에 업로드"}
        </button>

        {uploadAllError && (
          <p style={{ color: "red" }}>업로드 에러: {uploadAllError.message}</p>
        )}
      </section>

      {/* 벡터 검색 */}
      <section>
        <h2>벡터 검색</h2>
        <p>사용자 질의를 받아 벡터 검색 및 스니펫을 반환합니다.</p>
        <div style={{ marginBottom: "15px" }}>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="검색할 질문을 입력하세요 (예: 부정청탁에 관련된 내용을 알려줘)"
              style={{ width: "500px", marginRight: "10px", padding: "8px" }}
            />
          </div>
          <div
            style={{
              marginBottom: "10px",
              display: "flex",
              alignItems: "center",
              gap: "15px",
            }}
          >
            <label>
              Top K:
              <input
                type="number"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                min="1"
                max="20"
                style={{ width: "60px", marginLeft: "5px", padding: "4px" }}
              />
            </label>
            <label>
              Security Level:
              <input
                type="number"
                value={securityLevel}
                onChange={(e) => setSecurityLevel(Number(e.target.value))}
                min="1"
                max="5"
                style={{ width: "60px", marginLeft: "5px", padding: "4px" }}
              />
            </label>
            <label>
              Model:
              <select
                value={selectedModel}
                onChange={(e) =>
                  setSelectedModel(
                    e.target.value as "bge" | "qwen0.4b" | "qwen4b"
                  )
                }
                style={{ marginLeft: "5px", padding: "4px" }}
              >
                <option value="bge">BGE</option>
                <option value="qwen0.4b">Qwen 0.4B</option>
                <option value="qwen4b">Qwen 4B</option>
              </select>
            </label>
          </div>
          <button
            onClick={handleVectorSearchClick}
            disabled={isVectorSearching}
            style={{
              padding: "10px 20px",
              backgroundColor: isVectorSearching ? "#ccc" : "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: isVectorSearching ? "not-allowed" : "pointer",
            }}
          >
            {isVectorSearching ? "검색 중..." : "벡터 검색 실행"}
          </button>
        </div>

        {vectorSearchError && (
          <p style={{ color: "red" }}>검색 에러: {vectorSearchError.message}</p>
        )}

        {/* 검색 결과 표시 */}
        {searchPrompt && (
          <div style={{ marginTop: "20px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <h3>검색 결과:</h3>
              {elapsedTime && (
                <span style={{ fontSize: "14px", color: "#666" }}>
                  처리 시간: {elapsedTime.toFixed(2)}초
                </span>
              )}
            </div>

            {/* Prompt 표시 */}
            <div
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "20px",
                backgroundColor: "#f8f9fa",
                marginBottom: "15px",
              }}
            >
              <h4 style={{ margin: "0 0 15px 0", color: "#333" }}>
                생성된 프롬프트:
              </h4>
              <div
                style={{
                  whiteSpace: "pre-wrap",
                  fontSize: "14px",
                  lineHeight: "1.6",
                  color: "#555",
                  maxHeight: "500px",
                  overflowY: "auto",
                  backgroundColor: "white",
                  padding: "15px",
                  borderRadius: "4px",
                  border: "1px solid #e9ecef",
                }}
              >
                {searchPrompt}
              </div>
            </div>

            {/* 추가 정보 표시 */}
            {searchResults && (
              <div
                style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}
              >
                {searchResults.length > 0 ? (
                  <p>관련 문서 {searchResults.length}개 발견</p>
                ) : (
                  <p>관련 문서를 찾지 못했습니다.</p>
                )}
              </div>
            )}
          </div>
        )}

        {!searchPrompt && searchResults && searchResults.length === 0 && (
          <p style={{ color: "#666" }}>검색 결과가 없습니다.</p>
        )}
      </section>
    </div>
  );
};

export default VectorDBSettings;
