import type { WorkspaceListItemType } from "~/api/api";
import classNames from "classnames/bind";
import styles from "./WorkspacesContent.module.scss";
import { Link } from "react-router";
import { useState } from "react";
import { useParams } from "react-router";
import { useLocation } from "react-router";
import WSDropdown from "./WSDropdown";
const cx = classNames.bind(styles);

type WorkspacesContentProps = {
  workspaces: WorkspaceListItemType[];
  isCollapsed?: boolean;
};

const WorkspacesContent = ({
  workspaces,
  isCollapsed = false,
}: WorkspacesContentProps) => {
  const location = useLocation();
  const [selectedWorkspaceSlug, setSelectedWorkspaceSlug] = useState<
    string | null
  >(null);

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
      {workspaces?.map((workspace) => (
        <div key={workspace.slug}>
          <div
            className={cx("workspace")}
            onClick={() => handleWorkspaceClick(workspace.slug)}
            title={workspace.name}
          >
            
            <div className={cx({workspace_item:true, selected: selectedWorkspaceSlug === workspace.slug})}>
              <img src="/nav-rectangle.svg" alt="" />
              <span className={cx("workspace_item_name")}>{workspace.name}</span>
            </div>
            <WSDropdown
              variant="workspace"
              workspaceSlug={workspace.slug}
              trigger={
                <div className={cx("img_wrap")}>
                  <img src="/workspace-setting.svg" alt="setting" />
                </div>
              }
            />
          </div>
          {/* 선택된 workspace의 thread만 표시 */}
          {selectedWorkspaceSlug === workspace.slug && (
            <div className={cx("threads")}>
              <div className={cx("threads_wrap")}>
                {workspace.threads?.map((thread) => {
                  const isThreadActive = location.pathname.includes(
                    `/thread/${thread.thread_slug}/`
                  );
                  return (
                    <Link
                      key={thread.id}
                      to={`/workspace/${workspace.slug}/thread/${thread.thread_slug}/chats`}
                      className={cx({
                        threads_item: true,
                        selected: isThreadActive,
                      })}
                    >
                      {thread.name}
                    </Link>
                  );
                })}
                <WSDropdown
                  variant="thread"
                  trigger={
                    <div className={cx("img_wrap")}>
                      <img src="/workspace-setting.svg" alt="setting" />
                    </div>
                  }
                />
              </div>
              <div className={cx("threads_new")}>
                <img src="/thread-plus.svg" alt="" />
                <span className={cx("threads_new_label")}>New Thread</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default WorkspacesContent;