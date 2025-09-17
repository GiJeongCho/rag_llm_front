//Summary, DocGen 공통 마크업
import type { ReactNode } from "react";
import styles from "./DocSummary.module.scss";
import classNames from "classnames/bind";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";

const cx = classNames.bind(styles);

type DocSummaryProps = {
  left?: ReactNode;
  right?: ReactNode;
  leftHeader?: ReactNode;
  rightHeader?: ReactNode;
  className?: string;
};

const DocSummary = ({
  left,
  right,
  leftHeader,
  rightHeader,
  className,
}: DocSummaryProps) => {
  const wrapClass = cx("wrap", className);
  return (
    <section className={wrapClass}>
      <div className={cx("left")}>
        <div className={cx("panel_header")}>{leftHeader}</div>
        <div className={cx("panel_body")}>
          {left ?? (
            <form className={cx("form")} onSubmit={(e) => e.preventDefault()}>
              <fieldset className={cx("group")}>
                <legend className={cx("group_title")}>양식 선택</legend>
                <ul className={cx("pill_nav")} role="tablist">
                  <li className={cx("pill_item")}>
                    <button type="button" className={cx("pill_btn")}>
                      커스텀 프롬프트
                    </button>
                  </li>
                  <li className={cx("pill_item")}>
                    <button type="button" className={cx("pill_btn", "active")}>
                      회의록
                    </button>
                  </li>
                  <li className={cx("pill_item")}>
                    <button type="button" className={cx("pill_btn")}>
                      보고서
                    </button>
                  </li>
                  <li className={cx("pill_item")}>
                    <button type="button" className={cx("pill_btn")}>
                      운영 계획서
                    </button>
                  </li>
                </ul>
              </fieldset>

              <fieldset className={cx("group")}>
                <legend className={cx("group_title")}>시스템 프롬프트</legend>
                <textarea
                  className={cx("textarea")}
                  rows={6}
                  placeholder="전문 비즈니스 라이터입니다. 아래 입력값을 반영해 ‘회의록’을 작성하세요..."
                />
                <p className={cx("helper")}>
                  [보고서 요구 형식] 기본정보, 참석자, 보고서 작성 등 항목 포함
                </p>
              </fieldset>

              <fieldset className={cx("group")}>
                <legend className={cx("group_title")}>기본 정보</legend>
                <div className={cx("row", "cols3")}>
                  <label className={cx("field")}>
                    <span className={cx("label")}>회의 일시</span>
                    <input className={cx("input")} type="date" />
                  </label>
                  <label className={cx("field")}>
                    <span className={cx("label")}>작성자</span>
                    <input
                      className={cx("input")}
                      type="text"
                      placeholder="홍길동"
                    />
                  </label>
                  <label className={cx("field")}>
                    <span className={cx("label")}>참여자</span>
                    <input
                      className={cx("input")}
                      type="text"
                      placeholder="이름1, 이름2"
                    />
                  </label>
                </div>
              </fieldset>

              <fieldset className={cx("group")}>
                <legend className={cx("group_title")}>
                  내용 및 요청사항 입력
                </legend>
                <textarea
                  className={cx("textarea")}
                  rows={4}
                  placeholder="건물 신축 A사업 설계 변경 및 건축 디자인 벤치마킹을 위한 회의록"
                />
              </fieldset>

              <fieldset className={cx("group")}>
                <legend className={cx("group_title")}>파일 업로드</legend>
                <ul className={cx("chips")}>
                  <li className={cx("chip")}>
                    <span className={cx("chip_text")}>
                      202507_사업보고서_v2.0.pdf
                    </span>
                    <span aria-hidden>×</span>
                  </li>
                  <li className={cx("chip")}>
                    <span className={cx("chip_text")}>
                      202507_사업보고서_v2.0.pdf
                    </span>
                    <span aria-hidden>×</span>
                  </li>
                </ul>
                <Dropzone
                  onFiles={() => {}} // TODO: 파일 업로드 처리
                  multiple={true}
                  activeClassName={cx("drag_active")}
                />
                <div className={cx("form_actions")}>
                  <button type="submit" className={cx("btn", "btn_primary")}>
                    실행하기 →
                  </button>
                  <button type="reset" className={cx("btn", "btn_ghost")}>
                    초기화
                  </button>
                </div>
              </fieldset>
            </form>
          )}
        </div>
      </div>
      <div className={cx("right")}>
        <div className={cx("panel_header")}>{rightHeader}</div>
        <div className={cx("panel_body")}>
          {right ?? (
            <section className={cx("result")}>
              <header className={cx("result_bar")}>
                <h3 className={cx("result_title")}>제목</h3>
                <div className={cx("result_actions")}>
                  <button className={cx("icon_btn")} aria-label="공유">
                    🔗
                  </button>
                  <button className={cx("icon_btn")} aria-label="복사">
                    📄
                  </button>
                  <button className={cx("icon_btn")} aria-label="좋아요">
                    👍
                  </button>
                  <button className={cx("icon_btn")} aria-label="싫어요">
                    👎
                  </button>
                </div>
              </header>
              <article className={cx("result_view")}>
                <p className={cx("muted")}>요약 결과가 여기에 표시됩니다.</p>
              </article>
              <footer className={cx("result_pager")}>
                <span>page</span>
                <button className={cx("pager_btn")} aria-label="prev">
                  ‹
                </button>
                <span>1 / 2</span>
                <button className={cx("pager_btn")} aria-label="next">
                  ›
                </button>
              </footer>
            </section>
          )}
        </div>
      </div>
    </section>
  );
};

export default DocSummary;
