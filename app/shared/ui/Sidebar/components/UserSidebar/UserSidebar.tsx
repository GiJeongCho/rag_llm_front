import styles from "./UserSidebar.module.scss";
import classNames from "classnames/bind";
import { Link, useLocation } from "react-router";
import { useState } from "react";
import { useWorkspacesQAQuery } from "~/shared/hooks/useWorkspacesQuery";
import useNewWorkspaceMutation from "~/shared/hooks/useNewWorkspaceMutation";
import WorkspacesContent from "./SidebarQA/QAList";
import NewWorkspaceModal from "~/shared/ui/Sidebar/components/UserSidebar/SidebarQA/NewQAModal";

const cx = classNames.bind(styles);

const UserMenuItems = [
  { name: "텍스트 요약", path: "/text-summary", icon: "/nav-summary.svg" },
  { name: "문서 생성", path: "/document-search", icon: "/nav-docgen.svg" },
];

type UserSidebarProps = {
  isOpen: boolean;
};

const UserSidebar = ({ isOpen }: UserSidebarProps) => {
  const location = useLocation();

  const { data: workspacesQA } = useWorkspacesQAQuery();
  const createWorkspaceMutation = useNewWorkspaceMutation("qa");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateWorkspace = (name: string) => {
    createWorkspaceMutation.mutate(name, {
      onSuccess: (response) => {
        console.log("워크스페이스 생성 성공:", response);
        setIsModalOpen(false);
      },
      onError: (error) => {
        console.error("워크스페이스 생성 실패:", error);
      },
    });
  };

  return (
    <>
      <div className={cx("user_search", { collapsed: !isOpen })}>
        <input className={cx("input_primary")} placeholder="Search" />
        <button
          className={cx("btn_primary_border")}
          onClick={() => setIsModalOpen(true)}
        >
          <img src="/side-plus.png" alt="+" width={16} height={16} />
          New workspaces
        </button>
        <NewWorkspaceModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateWorkspace}
          size="lg"
          isLoading={createWorkspaceMutation.isPending}
        />
      </div>

      <nav className={cx("user_workspaces")}>
        {workspacesQA && (
          <WorkspacesContent workspaces={workspacesQA} isCollapsed={!isOpen} />
        )}
      </nav>

      <nav className={cx("user_nav")}>
        <div>
          {UserMenuItems.map((item) => {
            const isActive = location.pathname.includes(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cx("user_item", {
                  collapsed: !isOpen,
                  selected: isActive,
                })}
                title={item.name}
              >
                <span
                  className={cx("icon_mask_md")}
                  style={{
                    WebkitMaskImage: `url(${item.icon})`,
                    maskImage: `url(${item.icon})`,
                  }}
                />
                <span className={cx("user_label_wrap", { collapsed: !isOpen })}>
                  <span className={cx("user_label")}>{item.name}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default UserSidebar;
