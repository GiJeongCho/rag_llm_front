import type { WorkspaceListItemType } from "~/api/api";
import classNames from "classnames/bind";
import styles from "./QAList.module.scss";
import { Link } from "react-router";
import { useState } from "react";
import { useLocation } from "react-router";
import QADropdown from "./QADropdown";
import UploadDocumentsModal from "./QAUploadDocumentsModal";
const cx = classNames.bind(styles);

type QAListProps = {
  workspaces: WorkspaceListItemType[];
  isCollapsed?: boolean;
};

const QAList = ({ workspaces, isCollapsed = false }: QAListProps) => {
  const location = useLocation();
  const [selectedWorkspaceSlug, setSelectedWorkspaceSlug] = useState<
    string | null
  >(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadWorkspaceSlug, setUploadWorkspaceSlug] = useState<string | null>(
    null
  );
  const handleWorkspaceClick = (slug: string) => {
    if (selectedWorkspaceSlug === slug) {
      setSelectedWorkspaceSlug(null);
    } else {
      setSelectedWorkspaceSlug(slug);
    }
  };

  return (
    <div
      className={cx({
        workspace_list: true,
        collapsed: isCollapsed,
      })}
    >
      {workspaces?.map((workspace) => {
        const isWorkspaceRouteActive = location.pathname.includes(
          `/workspace/${workspace.slug}/`
        );
        const isWorkspaceOpen =
          isWorkspaceRouteActive || selectedWorkspaceSlug === workspace.slug;

        return (
          <div key={workspace.slug}>
            <div
              className={cx("workspace")}
              onClick={() => handleWorkspaceClick(workspace.slug)}
              title={workspace.name}
            >
              <div
                className={cx({
                  workspace_item: true,
                  selected:
                    isWorkspaceRouteActive ||
                    selectedWorkspaceSlug === workspace.slug,
                })}
              >
                <span
                  className={cx("icon_mask_xs")}
                  style={{
                    WebkitMaskImage: `url(/nav-rectangle.svg)`,
                    maskImage: `url(/nav-rectangle.svg)`,
                  }}
                />
                <span className={cx("workspace_item_name")}>
                  {workspace.name}
                </span>
              </div>
              {/* 워크스페이스 드롭다운 */}
              <QADropdown
                variant="workspace"
                workspaceSlug={workspace.slug}
                trigger={
                  <div className={cx("img_wrap")}>
                    <img src="/workspace-setting.svg" alt="setting" />
                  </div>
                }
                onUpload={() => {
                  setIsUploadOpen(true);
                  setUploadWorkspaceSlug(workspace.slug);
                }}
              />
              {/* 파일 업로드 모달 */}
              <UploadDocumentsModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                workspaceSlug={uploadWorkspaceSlug ?? undefined}
              />
            </div>
            {/* 선택된 workspace의 thread만 표시 */}
            {isWorkspaceOpen && (
              <div className={cx("threads")}>
                {workspace.threads?.map((thread) => {
                  const isThreadActive = location.pathname.includes(
                    `/thread/${thread.thread_slug}/`
                  );
                  return (
                    <div key={thread.id} className={cx("threads_wrap")}>
                      <Link
                        to={`/workspace/${workspace.slug}/thread/${thread.thread_slug}/chats`}
                        className={cx({
                          threads_item: true,
                          selected: isThreadActive,
                        })}
                      >
                        {thread.name}
                      </Link>
                      {/* 쓰레드 드롭다운 */}
                      <QADropdown
                        variant="thread"
                        threadId={thread.id}
                        trigger={
                          <div className={cx("img_wrap")}>
                            <img src="/workspace-setting.svg" alt="setting" />
                          </div>
                        }
                      />
                    </div>
                  );
                })}
                <div className={cx("threads_new")}>
                  <img src="/thread-plus.svg" alt="" />
                  <span className={cx("threads_new_label")}>New Thread</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default QAList;
