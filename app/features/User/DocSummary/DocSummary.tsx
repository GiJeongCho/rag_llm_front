//Summary, DocGen 공통 마크업
import { useState, type ReactNode } from "react";
import styles from "./DocSummary.module.scss";
import classNames from "classnames/bind";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";
import ActionButtons from "~/shared/ui/Button/ActionButtons";
import {
  Textarea,
  Input,
  Label,
  Field,
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  ComboboxButton,
  Fieldset,
} from "@headlessui/react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid";
import { UploadList } from "~/shared/ui/UploadList/UploadList";
import { useUploadProcessor } from "~/shared/hooks/useUploadProcessor";
import { useDuplicateUploadResolver } from "~/shared/ui/Sidebar/UserSidebar/SidebarQAList/QADocUploadModal/hooks/useDuplicateUploadResolver";
import { useServerDocuments } from "~/shared/ui/Sidebar/UserSidebar/SidebarQAList/QADocUploadModal/hooks/useServerDocuments";
import { ServerDocumentsList } from "~/shared/ui/Sidebar/UserSidebar/SidebarQAList/QADocUploadModal/ServerDocumentsList/ServerDocumentsList";
import SelectModel from "../../../shared/ui/SelectModel/SelectModel";

const cx = classNames.bind(styles);

type DocSummaryProps = {
  left?: ReactNode;
  right?: ReactNode;
  leftHeader?: ReactNode;
  rightHeader?: ReactNode;
  className?: string;
  workspaceSlug?: string;
  category?: "summary" | "doc_gen";
};

type ModelOption = { id: number; name: string };

const models: ModelOption[] = [
  { id: 1, name: "qwen2.5-7b" },
  { id: 2, name: "gpt-oss-20b" },
  { id: 3, name: "gemma3" },
];

const DocSummary = ({
  left,
  right,
  leftHeader,
  rightHeader,
  className,
  workspaceSlug,
  category,
}: DocSummaryProps) => {
  const { items, isUploading, processFiles, removeItem } = useUploadProcessor(
    workspaceSlug,
    true
  );
  const { documents, removeServerDocument, isDeleting } = useServerDocuments(
    workspaceSlug,
    true
  );

  const titles = documents.map((d) => d.title);
  const handleFiles = useDuplicateUploadResolver(titles, processFiles, {
    message:
      "같은 제목의 문서가 이미 존재합니다.\n이름을 변경하여 업로드하시겠습니까?",
  });
  const hasPendingOrError = items.some((it) => it.status !== "success");
  const wrapClass = cx("wrap", className);

  const [selectedModel, setSelectedModel] = useState<ModelOption>(models[0]);
  const [query, setQuery] = useState("");
  const filteredModels =
    query === ""
      ? models
      : models.filter((model) => {
          return model.name.toLowerCase().includes(query.toLowerCase());
        });

  return (
    <section className={wrapClass}>
      <div className={cx("left")}>
        <div className={cx("header")}>
          <h3 className={cx("panel_header")}>{leftHeader}</h3>
          <div className={cx("combobox_primary")}>
            <SelectModel<ModelOption>
              options={models}
              value={selectedModel}
              onChange={(v) => setSelectedModel(v ?? models[0])}
              getLabel={(m) => m.name}
              getKey={(m) => m.id}
              size="sm"
              ariaLabel="Model"
            />
          </div>
        </div>
        <div className={cx("panel_body")}>
          {left ?? (
            <form className={cx("form")} onSubmit={(e) => e.preventDefault()}>
              <Fieldset className={cx("group")}>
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
                  {/* <li className={cx("pill_item")}>
                    <button type="button" className={cx("pill_btn")}>
                      보고서
                    </button>
                  </li>
                  <li className={cx("pill_item")}>
                    <button type="button" className={cx("pill_btn")}>
                      운영 계획서
                    </button> 
                  </li> */}
                </ul>
              </Fieldset>

              <Field className={cx("group")}>
                <Label className={cx("group_title")}>시스템 프롬프트</Label>
                <Textarea
                  className={cx("textarea")}
                  rows={6}
                  placeholder="시스템 프롬프트 부분"
                />
              </Field>

              <Fieldset className={cx("group")}>
                <div className={cx("row", "cols3")}>
                  <Field className={cx("field")}>
                    <Label className={cx("group_title")}>회의 일시</Label>
                    <Input className={cx("input")} type="date" />
                  </Field>
                  <Field className={cx("field")}>
                    <Label className={cx("group_title")}>작성자</Label>
                    <Input
                      className={cx("input")}
                      type="text"
                      placeholder="홍길동"
                    />
                  </Field>
                  <Field className={cx("field")}>
                    <Label className={cx("group_title")}>참여자</Label>
                    <Input
                      className={cx("input")}
                      type="text"
                      placeholder="이름1, 이름2"
                    />
                  </Field>
                </div>
              </Fieldset>

              <Field className={cx("group")}>
                <Label className={cx("group_title")}>
                  내용 및 요청사항 입력
                  <Textarea
                    className={cx("textarea")}
                    rows={4}
                    placeholder="건물 신축 A사업 설계 변경 및 건축 디자인 벤치마킹을 위한 회의록"
                  />
                </Label>
              </Field>

              <Field className={cx("group")}>
                <Label className={cx("group_title")}>파일 업로드</Label>

                <Dropzone
                  onFiles={handleFiles}
                  multiple={true}
                  activeClassName={cx("drag_active")}
                  disabled={isUploading}
                />
                {hasPendingOrError && (
                  <UploadList
                    items={items}
                    onRemove={removeItem}
                    disabled={isUploading}
                    className={cx("uploaded_list")}
                  />
                )}
                {documents.length > 0 && (
                  <ServerDocumentsList
                    documents={documents}
                    onRemove={removeServerDocument}
                    disabled={isDeleting}
                  />
                )}
                <div className={cx("form_actions")}>
                  <ActionButtons
                    primaryLabel="실행하기 →"
                    onPrimary={() => {}}
                    showCancel={false}
                  />
                </div>
              </Field>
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
                  <button
                    className={cx("icon_btn", "download_btn")}
                    aria-Field="공유"
                  ></button>
                  <button
                    className={cx("icon_btn", "copy_btn")}
                    aria-Field="복사"
                  >
                    📄
                  </button>
                  <button
                    className={cx("icon_btn", "like_btn")}
                    aria-Field="좋아요"
                  >
                    👍
                  </button>
                  <button
                    className={cx("icon_btn", "dislike_btn")}
                    aria-Field="싫어요"
                  >
                    👎
                  </button>
                </div>
              </header>
              <div className={cx("divider")} />
              <article className={cx("result_view")}>
                <p className={cx("muted")}>요약 결과가 여기에 표시됩니다.</p>
              </article>
              <footer className={cx("result_pager")}>
                <span>page</span>
                <button className={cx("pager_btn")} aria-Field="prev">
                  ‹
                </button>
                <span>1 / 2</span>
                <button className={cx("pager_btn")} aria-Field="next">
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
