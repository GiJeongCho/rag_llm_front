import { useMemo, useState } from "react";
import classNames from "classnames/bind";
import styles from "./PromptList.module.scss";
import Modal from "~/shared/ui/Modal/Modal";
import { useDeletePrompt, useListPrompts } from "../hooks/usePromptMutations";

const cx = classNames.bind(styles);

type Props = {
  onAdd: () => void;
};

const PromptList = ({ onAdd }: Props) => {
  // TODO: 실제 선택된 task/subtask에서 category/subtask를 받아와야 함. 우선 doc_gen만.
  const { data } = useListPrompts("doc_gen", null, true);
  const items = useMemo(() => Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []), [data]);
  const [dummy, setDummy] = useState<any[]>([
    { id: "dummy-1", title: "기본 프롬프트", updatedAt: new Date().toISOString() },
    { id: "dummy-2", title: "보고서 초안 프롬프트", updatedAt: new Date().toISOString() },
    { id: "dummy-3", title: "요청서 템플릿 프롬프트", updatedAt: new Date().toISOString() },
  ]);
  const itemsToRender = items.length > 0 ? items : dummy;

  const [toDeleteId, setToDeleteId] = useState<string | number | null>(null);
  const del = useDeletePrompt("doc_gen", null);

  return (
    <div className={cx("wrap")}>
      <div className={cx("header")}>
        <h2 className={cx("title")}>
          시스템 프롬프트 목록
        </h2>
        <button type="button" className={cx("button")} onClick={onAdd}>
          <span className={cx("icon", "iconAdd")} />
          <span>프롬프트 추가</span>
        </button>
      </div>

      {itemsToRender.length === 0 ? (
        <div className={cx("empty")}>
          등록된 프롬프트가 없습니다.
        </div>
      ) : (
        <ul className={cx("list")}>
          {itemsToRender.map((p: any) => (
            <li key={p.id} className={cx("item")}>
              <div className={cx("meta")}>
                <div className={cx("name")}>{p.title || p.name || `프롬프트 #${p.id}`}</div>
                {/* <div className={cx("sub")}>{(p.updatedAt || p.createdAt || "").toString()}</div> */}
              </div>
              <div className={cx("row_actions")}>
                {/* <button type="button" className={cx("small_btn", "danger")} onClick={() => setToDeleteId(p.id)}>삭제</button> */}
                <button type="button" className={cx("cellDelete")} aria-label="삭제" onClick={() => setToDeleteId(p.id)}>
                  <span className={cx("deleteIcon")} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={toDeleteId !== null} onClose={() => setToDeleteId(null)} title="삭제 확인" size="sm">
        <div style={{ paddingTop: 8 }}>정말 <span style={{ color: "#e60a50", fontWeight: "bold" }}>삭제</span>하시겠습니까?</div>
        <div className={cx("modalBtn")} style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
          <button type="button" className={cx("small_btn")} onClick={() => setToDeleteId(null)}>취소</button>
          <button
            type="button"
            className={cx("small_btn", "danger")}
            onClick={async () => {
              if (toDeleteId === null) return;
              try {
                if (String(toDeleteId).startsWith("dummy-")) {
                  setDummy((prev) => prev.filter((x) => String(x.id) !== String(toDeleteId)));
                } else {
                  await del.mutateAsync(toDeleteId);
                }
              } finally {
                setToDeleteId(null);
              }
            }}
          >
            삭제
          </button>
          {/* <button type="button" className={cx("cellDelete")} aria-label="삭제" onClick={async () => {
            if (toDeleteId === null) return;
            try {
              if (String(toDeleteId).startsWith("dummy-")) {
                setDummy((prev) => prev.filter((x) => String(x.id) !== String(toDeleteId)));
              } else {
                await del.mutateAsync(toDeleteId);
              }
            } finally {
              setToDeleteId(null);
            }
          }}>
            <span className={cx("deleteIcon")} />
          </button> */}
        </div>
      </Modal>
    </div>
  );
};

export default PromptList;

