import React from "react";
import styles from "./SecuritySettings.module.scss";
import classNames from "classnames/bind";
import type { SecurityLevelSingleBodyType } from "~/api/api";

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
}) => {
  const renderSecurityLevelRows = () => {
    const rows: React.ReactNode[] = [];
    const count = Math.max(1, maxLevel);
    for (let i = 1; i <= count; i += 1) {
      const key = String(i);
      rows.push(
        <div key={key} className={cx("levelRow")}>
          <div className={cx("levelHeader")}>
            <strong>{`level${key}`}</strong>
            <img src="/open.png" alt="open" />
          </div>
          <div className={cx("levelInput")}>
            <input
              value={levelInputs[key] ?? ""}
              onChange={(e) => onLevelInputChange(key, e.target.value)}
              placeholder="예: @일반@공개  또는  #키워드 #키워드"
              className={cx("input")}
            />
            <div className={cx("KeywordFileName","levelKeywordFile")}>
              <select className={cx("fileSelect")}>
                <option value="" disabled selected>키워드 파일 선택</option>
                <option value="file1.txt">file1.txt</option>
              </select>
            </div>
            <div className={cx("levelKeywordFile")}>
              <button className={cx("btnStyle")}><img src="/plus.png" alt="plus" />
                키워드 파일로 추가하기</button>
            </div>
          </div>
        </div>
      );
    }
    return <div className={cx("levelGrid")}>{rows}</div>;
  };

  const getSecuritySaveLabel = () => {
    if (isSavingSecurity) return "저장 중...";
    return "보안 설정 저장";
  };

  return (
    <section className={cx("securitySection")}>
      <div className={cx("flex")} >
        <h2 className={cx("sectionTitle")}>보안 설정</h2>
        <p className={cx("securityEdit", "flex")}>
          <img src="/edit.png" alt="edit" />
          키워드 수정&추가</p>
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

          {renderSecurityLevelRows()}

          <div className={cx("buttonGroup")}>
            <button
              onClick={onSaveSecurity}
              disabled={isSavingSecurity || !isSecurityReady}
              className={cx("saveButton")}
            >
              {getSecuritySaveLabel()}
            </button>
          </div>
          {securityError && <p className={cx("error")}>에러: {securityError.message}</p>}
        </div>

      </div>
    </section>
  );
};

export default SecuritySettings;
