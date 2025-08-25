import type { WorkspaceListItemType } from "~/shared/api/api";
import classNames from "classnames/bind";
import styles from "./WorkspacesContent.module.scss";
import navRectangle from "~/../public/nav-rectangle.svg";
import { Link } from "react-router";
import settingsIcon from "~/../public/workspace-setting.svg";
import { useState } from "react";
import plusIcon from "~/../public/thread-plus.svg"
const cx = classNames.bind(styles);

type WorkspacesContentProps = {
  workspaces: WorkspaceListItemType[];
  isCollapsed?: boolean;
};

const WorkspacesContent = ({
  workspaces,
  isCollapsed = false,
}: WorkspacesContentProps) => {
  const [selectedWorkspaceSlug, setSelectedWorkspaceSlug] = useState<
    string | null
  >(null);

  const handleWorkspaceClick = (slug: string) => {
    setSelectedWorkspaceSlug(selectedWorkspaceSlug === slug ? null : slug);
  };
  console.log(workspaces.map((workspace) => workspace.threads));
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
            className={cx({
              workspace_item: true,
              selected: selectedWorkspaceSlug === workspace.slug,
            })}
            onClick={() => handleWorkspaceClick(workspace.slug)}
            title={workspace.name}
          >
            <img src={navRectangle} alt="" width={12} />
            <span className={cx("label_wrap")}>
              <span className={cx("label")}>{workspace.name}</span>
            </span>
          </div>
          {/* 선택된 workspace의 thread만 표시 */}
          {selectedWorkspaceSlug === workspace.slug && (
            <div className={cx("threads")}>
              {workspace.threads?.map((thread) => (
                <Link
                key={thread.id}
                  to={`/workspace/${workspace.slug}/thread/${thread.thread_slug}/chats`}
                  className={cx("threads_item")}
                >
                  {thread.name}
                </Link>
              ))}
              <div className={cx("threads_new")}>
                <img src={plusIcon} alt="" />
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
