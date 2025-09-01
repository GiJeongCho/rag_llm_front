import styles from "./AdminSidebar.module.scss";
import classNames from "classnames/bind";
import { Link, useLocation } from "react-router";
import { useState, useEffect } from "react";

const cx = classNames.bind(styles);

type AdminSubItem = {
  name: string;
  path: string;
  icon: string;
};

type AdminMenuItem = {
  name: string;
  icon: string;
  path?: string;
  subItem?: AdminSubItem[];
};

const AdminMenuItems: AdminMenuItem[] = [
  {
    name: "사용자 관리",
    icon: "/admin-sidebar-user.svg",
    path: "/admin/user-management",
  },
  {
    name: "보안",
    icon: "/admin-sidebar-security.svg",
    path: "/admin/security",
  },
  {
    name: "백터 DB 관리",
    icon: "/admin-sidebar-vectordb.svg",
    subItem: [
      {
        name: "백터 DB 설정",
        path: "/admin/vector-db-settings",
        icon: "/admin-sidebar-user.svg",
      },
      {
        name: "검사-찾아보기",
        path: "/admin/vector-db-search",
        icon: "/admin-sidebar-user.svg",
      },
    ],
  },
  // {
  //   name: "테스크 관리",
  //   icon: "/admin-sidebar-tasks.svg",
  //   subItem: [
  //     {
  //       name: "프롬프트 관리",
  //       path: "/admin/users",
  //       icon: "",
  //     },
  //   ],
  // },
  // {
  //   name: "LLM 모델",
  //   icon: "/admin-sidebar-llm.svg",
  //   subItem: [
  //     {
  //       name: "LLM 설정",
  //       path: "/admin/llm-settings",
  //       icon: "",
  //     },
  //     {
  //       name: "모델 성능 테스트",
  //       path: "/admin/test-model",
  //       icon: "",
  //     },
  //     {
  //       name: "모델 관리",
  //       path: "/admin/model-management",
  //       icon: "",
  //     },
  //     {
  //       name: "문서 세부설정",
  //       path: "/admin/document-settings",
  //       icon: "",
  //     },
  //   ],
  // },
  // {
  //   name: "파인튜닝",
  //   path: "",
  //   icon: "/admin-sidebar-tuning.svg",
  // },
];

type AdminSidebarProps = {
  isOpen: boolean;
};

const AdminSidebar = ({ isOpen }: AdminSidebarProps) => {
  const location = useLocation();
  const [openGroupName, setOpenGroupName] = useState<string | null>(null);

  const handleGroupClick = (name: string) => {
    if (openGroupName === name) {
      setOpenGroupName(null);
    } else {
      setOpenGroupName(name);
    }
  };

  // 현재 경로에 맞춰 그룹 오픈 상태 자동 동기화
    // 라우트 변경 시에만 그룹 오픈 상태를 경로에 맞춰 동기화
    useEffect(() => {
      const group = AdminMenuItems.find((item) =>
        item.subItem?.some((s) => location.pathname.startsWith(s.path))
      );
      setOpenGroupName(group ? group.name : null);
    }, [location.pathname]);

  const renderItem = (item: AdminMenuItem) => {
    if (item.path && !item.subItem) {
      const isActive = location.pathname.includes(item.path);
      return (
        <Link
          key={item.name}
          to={item.path}
          className={cx("admin_item", { collapsed: !isOpen, selected: isActive })}
          title={item.name}
        >
          <span className={cx("icon_mask_md")} style={{ WebkitMaskImage: `url(${item.icon})`, maskImage: `url(${item.icon})` }} />
          <span className={cx("admin_label_wrap", { collapsed: !isOpen })}>
            <span className={cx("admin_label")}>{item.name}</span>
          </span>
        </Link>
      );
    }
    const anySubActive = item.subItem?.some((s) => location.pathname.includes(s.path));
    const isGroupOpen = !!anySubActive || openGroupName === item.name;
    return (
      <div key={item.name} className={cx("menu_item_wrapper")}>
      <div
        className={cx("admin_item", { collapsed: !isOpen, selected: isGroupOpen })}
        title={item.name}
        onClick={() => handleGroupClick(item.name)}
      >
        <span className={cx("icon_mask_md")} style={{ WebkitMaskImage: `url(${item.icon})`, maskImage: `url(${item.icon})` }} />
        <span className={cx("admin_label_wrap", { collapsed: !isOpen })}>
          <span className={cx("admin_label")}>{item.name}</span>
        </span>
      </div>
      {isGroupOpen && (
        <div className={cx("sub_items")}> 
        {item.subItem?.map((sub) => {
          const isSubActive = location.pathname.includes(sub.path);
          return (
            <div key={sub.name} className={cx("sub_item_wrap")}> 
              <Link
                to={sub.path}
                className={cx({
                  sub_contents: true,
                  selected: isSubActive,
                })}
              >
                <span className={cx("icon_mask_sm")} style={{ WebkitMaskImage: `url(${sub.icon})`, maskImage: `url(${sub.icon})` }} />
                <span>{sub.name}</span>
              </Link>
            </div>
          );
        })}
        </div>
      )}
      </div>
    );
  };

  return (
    <>
      <nav className={cx("admin_nav")}>
        <div>{AdminMenuItems.map((item) => renderItem(item))}</div>
      </nav>
    </>
  );
};

export default AdminSidebar;
