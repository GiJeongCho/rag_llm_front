import styles from "./AdminSidebar.module.scss";
import classNames from "classnames/bind";
import { Link, useLocation } from "react-router";
import { useState, useEffect } from "react";
import LanguageMenu from "~/shared/ui/LanguageMenu/LanguageMenu";
import useI18n from "~/shared/hooks/useI18n";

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
  // {
  //   name: "보안",
  //   icon: "/admin-sidebar-security.svg",
  //   path: "/admin/security",
  // },
  {
    name: "보안 설정 및 벡터 DB 관리",
    icon: "/admin-sidebar-vectordb.svg",
    subItem: [
      {
        name: "벡터 DB 설정",
        path: "/admin/vector-db-settings",
        icon: "/admin-sidebar-vectorDBmanage.svg",
      },
      {
        name: "벡터 DB 조회",
        path: "/admin/vector-db-search",
        icon: "/admin-sidebar-vectorDBsearch.svg",
      },
    ],
  },
  {
    name: "프롬프트 및 LLM 서비스 설정",
    icon: "/admin-sidebar-prompt.svg",
    path: "/admin/prompt-LLM-settings",
  },
  {
    name: "LLM 모델",
    icon: "/admin-sidebar-llm.svg",
    subItem: [
      {
        name: "LLM 모델별 세부 설정",
        path: "/admin/llm-detail-settings",
        icon: "/admin-sidebar-LLMmedelSetting.svg",
      },
      {
        name: "모델 관리",
        path: "/admin/LLM-memory-upload",
        icon: "/admin-sidebar-medelControl.svg",
      },
      {
        name: "서비스별 LLM 선택 및 평가",
        path: "/admin/llm-select-evaluation",
        icon: "/admin-sidebar-LLMselect.svg",
      },
      {
        name: "LLM 모델 파인튜닝",
        path: "/admin/finetuning-settings",
        icon: "/admin-sidebar-tuning.svg",
      },
    ],
  },
  {
    name: "ERP 관리",
    path: "",
    icon: "/admin-sidebar-ERP.svg",
  },
];

type AdminSidebarProps = {
  isOpen: boolean;
};

const AdminSidebar = ({ isOpen }: AdminSidebarProps) => {
  const { tx } = useI18n();
  const location = useLocation();
  const [openGroupName, setOpenGroupName] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('theme') : null;
    if (saved === 'dark') return 'dark';
    return 'light';
  });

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

  // 테마 동기화
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  const setLight = () => {
    setTheme('light');
  };
  const setDark = () => {
    setTheme('dark');
  };

  const renderItem = (item: AdminMenuItem) => {
    if (item.path && !item.subItem) {
      const isActive = location.pathname.includes(item.path);
      return (
        <Link
          key={item.name}
          to={item.path}
          className={cx("admin_item", { collapsed: !isOpen, selected: isActive })}
          title={tx(item.name, item.name /* default en fallback = same */)}
        >
          <span className={cx("icon_mask_md")} style={{ WebkitMaskImage: `url(${item.icon})`, maskImage: `url(${item.icon})` }} />
          <span className={cx("admin_label_wrap", { collapsed: !isOpen })}>
            <span className={cx("admin_label")}>{tx(item.name, translateAdmin(item.name))}</span>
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
          title={tx(item.name, translateAdmin(item.name))}
          onClick={() => handleGroupClick(item.name)}
        >
          <span className={cx("icon_mask_md")} style={{ WebkitMaskImage: `url(${item.icon})`, maskImage: `url(${item.icon})` }} />
          <span className={cx("admin_label_wrap", { collapsed: !isOpen })}>
            <span className={cx("admin_label")}>{tx(item.name, translateAdmin(item.name))}</span>
          </span>
        </div>
        {isGroupOpen && (
          <div className={cx("sub_items", { collapsed: !isOpen })}>
            {item.subItem?.map((sub) => {
              const isSubActive = location.pathname.includes(sub.path);
              return (
                <div key={sub.name} className={cx("sub_item_wrap")}>
                  <Link
                    to={sub.path}
                    className={cx({
                      sub_contents: true,
                      selected: isSubActive,
                      collapsed: !isOpen,
                    })}
                  >
                    <span className={cx("icon_mask_sm")} style={{ WebkitMaskImage: `url(${sub.icon})`, maskImage: `url(${sub.icon})` }} />
                    <span className={cx("sub_label")}>{tx(sub.name, translateAdmin(sub.name))}</span>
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
    <div className={cx("admin_container")}>
      <nav className={cx("admin_nav")}>
        <div>{AdminMenuItems.map((item) => renderItem(item))}</div>
      </nav>
      <div className={cx("theme_toggle_wrap", {collapsed: !isOpen})}>
        {/* 사용자 페이지로 이동 */}
        <Link
          to="/"
          className={cx("admin_item", { collapsed: !isOpen })}
          title={tx("사용자", "User")}
        >
          <span
            className={cx("icon_mask_md")}
            style={{ WebkitMaskImage: 'url(/admin.svg)', maskImage: 'url(/admin.svg)' }}
          />
          <span className={cx("admin_label_wrap", { collapsed: !isOpen })}>
            <span className={cx("admin_label")}>{tx("사용자", "User")}</span>
          </span>
        </Link>

        {/* 테마 전환 버튼 - 아이콘 + 텍스트 */}
        <button
          type="button"
          className={cx("admin_item", "theme_btn", { collapsed: !isOpen })}
          onClick={() => {
            if (theme === 'light') {
              setDark();
            } else {
              setLight();
            }
          }}
          aria-label={theme === 'dark' ? tx('라이트 모드', 'Light mode') : tx('다크 모드', 'Dark mode')}
          title={theme === 'dark' ? tx('라이트 모드', 'Light mode') : tx('다크 모드', 'Dark mode')}
        >
          {(() => {
            let icon = '/darkmode.svg';
            if (theme === 'dark') {
              icon = '/lightmode.svg';
            }
            return (
              <span
                className={cx("icon_mask_md")}
                style={{ WebkitMaskImage: `url(${icon})`, maskImage: `url(${icon})` }}
              />
            );
          })()}
          <span className={cx("admin_label_wrap", { collapsed: !isOpen })}>
            <span className={cx("admin_label")}>
              {theme === 'dark' ? tx('라이트 모드', 'Light mode') : tx('다크 모드', 'Dark mode')}
            </span>
          </span>
        </button>

        {/* 언어 전환 */}
        <LanguageMenu variant="admin" collapsed={!isOpen} />
      </div>
    </div>
  );
};

export default AdminSidebar;

// 간단한 한국어 → 영어 매핑
function translateAdmin(ko: string): string {
  switch (ko) {
    case '사용자 관리':
      return 'User Management';
    case '보안 설정 및 벡터 DB 관리':
      return 'Security & Vector DB';
    case '벡터 DB 설정':
      return 'Vector DB Settings';
    case '벡터 DB 조회':
      return 'Vector DB Search';
    case '프롬프트 및 LLM 서비스 설정':
      return 'Prompts & LLM Settings';
    case 'LLM 모델':
      return 'LLM Models';
    case 'LLM 모델별 세부 설정':
      return 'LLM Model Details';
    case '모델 관리':
      return 'Model Management';
    case '서비스별 LLM 선택 및 평가':
      return 'LLM Selection & Evaluation';
    case 'LLM 모델 파인튜닝':
      return 'LLM Model Fine-tuning';
    case 'ERP 관리':
      return 'ERP Management';
    default:
      return ko;
  }
}
