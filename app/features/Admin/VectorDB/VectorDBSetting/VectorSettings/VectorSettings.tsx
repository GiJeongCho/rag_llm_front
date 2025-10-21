import React from "react";
import styles from "./VectorSettings.module.scss";
import classNames from "classnames/bind";
import type { VectorSettingsBodyType } from "~/api/api";

const cx = classNames.bind(styles);

interface VectorSettingsProps {
  embeddingModel: string;
  onEmbeddingModelChange: (model: string) => void;
  searchType: NonNullable<VectorSettingsBodyType["searchType"]>;
  onSearchTypeChange: (type: NonNullable<VectorSettingsBodyType["searchType"]>) => void;
  chunkSize: number;
  onChunkSizeChange: (size: number) => void;
  overlap: number;
  onOverlapChange: (overlap: number) => void;
  onSaveSettings: () => void;
  isSettingsLoading: boolean;
  settingsError?: Error | null;
}

const VectorSettings: React.FC<VectorSettingsProps> = ({
  embeddingModel,
  onEmbeddingModelChange,
  searchType,
  onSearchTypeChange,
  chunkSize,
  onChunkSizeChange,
  overlap,
  onOverlapChange,
  onSaveSettings,
  isSettingsLoading,
  settingsError,
}) => {
  const getSaveLabel = () => {
    if (isSettingsLoading) return "저장 중...";
    return "설정 저장";
  };

  return (
    <section className={cx("settingsSection")}>
      <h2 className={cx("sectionTitle")}>설정 업데이트</h2>

      <div className={cx("settingGroup")}>
        <label className={cx("label", "embeddingLabel")}>
          임베딩 모델:&nbsp; </label>
        <select
          value={embeddingModel}
          onChange={(e) => onEmbeddingModelChange(e.target.value)}
          className={cx("select", "wide")}
        >
          <option value="qwen3_4b">qwen3_4b</option>
          <option value="qwen3_0_6b">qwen3_0_6b</option>
          <option value="bge">bge</option>
        </select>
      </div>
      <div className={cx("settingsGrid")}>
        <div className={cx("settingGroup")}>
          <label className={cx("label")}>
            검색 방식:&nbsp; </label>
          <select
            value={searchType ?? "hybrid"}
            onChange={(e) => onSearchTypeChange(e.target.value as any)}
            className={cx("select", "medium")}
          >
            <option value="hybrid">hybrid</option>
            <option value="semantic">semantic</option>
            <option value="bm25">bm25</option>
          </select>
        </div>

        <div className={cx("settingGroup")}>
          <label className={cx("label")}>
            chunkSize:&nbsp; </label>
          <input
            type="number"
            min={128}
            value={chunkSize}
            onChange={(e) => onChunkSizeChange(Number(e.target.value))}
            className={cx("input", "small")}
          />

        </div>

        <div className={cx("settingGroup")}>
          <label className={cx("label")}>
            overlap:&nbsp;</label>
          <input
            type="number"
            min={64}
            value={overlap}
            onChange={(e) => onOverlapChange(Number(e.target.value))}
            className={cx("input", "small")}
          />
        </div>

      </div>
      <div className={cx("buttonGroup")}>
        <button
          onClick={onSaveSettings}
          disabled={isSettingsLoading}
          className={cx("saveButton")}
        >
          {getSaveLabel()}
        </button>
      </div>
      {settingsError && <p className={cx("error")}>에러: {settingsError.message}</p>}
    </section>
  );
};

export default VectorSettings;
