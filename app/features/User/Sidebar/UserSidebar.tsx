import classNames from 'classnames/bind';
import { debounce } from 'lodash-es'; // 이 줄 추가
import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import useNewWorkspaceMutation from './hooks/useNewWorkspaceMutation';
import { useWorkspacesQAQuery } from './hooks/useWorkspacesQuery';
import SidebarDocGen from './SidebarDocGen/SidebarDocGen';
import NewQAModal from './SidebarQAList/NewQAModal/NewQAModal';
import QAList from './SidebarQAList/SidebarQAList';
import SidebarSummary from './SidebarSummary/SidebarSummary';
import styles from './UserSidebar.module.scss';
import LanguageMenu from '~/shared/ui/LanguageMenu/LanguageMenu';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type UserSidebarProps = {
    isOpen: boolean;
};

const UserSidebar = ({ isOpen }: UserSidebarProps) => {
    const { tx } = useI18n();
    const location = useLocation();
    const navigate = useNavigate();
    const { data: workspacesQA } = useWorkspacesQAQuery();
    const createWorkspaceMutation = useNewWorkspaceMutation('qna');
    const createWorkspaceMutationDocGen = useNewWorkspaceMutation('doc_gen');
    const createWorkspaceMutationSummary = useNewWorkspaceMutation('summary');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [search, setSearch] = useState<string | null>(null);

    // 테마 상태
    type ThemeMode = 'light' | 'dark';
    const [theme, setTheme] = useState<ThemeMode>('light');

    const applyTheme = (mode: ThemeMode) => {
        const root = document.documentElement;
        if (mode === 'dark') {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }
    };

    useEffect(() => {
        const stored = (window.localStorage.getItem('theme') as ThemeMode) || null;
        let initial: ThemeMode = 'light';
        if (stored === 'dark') {
            initial = 'dark';
        } else if (stored === 'light') {
            initial = 'light';
        } else {
            const hasDark = document.documentElement.getAttribute('data-theme') === 'dark';
            if (hasDark) {
                initial = 'dark';
            } else {
                initial = 'light';
            }
        }
        setTheme(initial);
        applyTheme(initial);
    }, []);

    const handleToggleTheme = () => {
        let next: ThemeMode = 'light';
        if (theme === 'light') {
            next = 'dark';
        } else {
            next = 'light';
        }
        setTheme(next);
        window.localStorage.setItem('theme', next);
        applyTheme(next);
    };

    const handleCreateQA = (name: string) => {
        createWorkspaceMutation.mutate(name, {
            onSuccess: response => {
                console.log('워크스페이스 생성 성공:', response);
                setIsModalOpen(false);
            },
            onError: error => {
                console.error('워크스페이스 생성 실패:', error);
            },
        });
    };
    const handleCreateDocGen = () => {
        createWorkspaceMutationDocGen.mutate('auto-doc-gen', {
            onSuccess: response => {
                console.log('Doc Generation 워크스페이스 생성 성공:', response);
            },
            onError: error => {
                console.error('Doc Generation 워크스페이스 생성 실패:', error);
            },
        });
    };
    const handleCreateSummary = () => {
        createWorkspaceMutationSummary.mutate('auto-summary', {
            onSuccess: response => {
                console.log('Summary 워크스페이스 생성 성공:', response);
            },
            onError: error => {
                console.error('Summary 워크스페이스 생성 실패:', error);
            },
        });
    };
    const isSummaryActive = location.pathname.includes('/summary');
    const isDocGenActive = location.pathname.includes('/doc-gen');

    const handleSearch = useCallback(
        debounce((e: ChangeEvent<HTMLInputElement>) => {
            setSearch(e.target.value);
        }, 300),
        [setSearch]
    );

    const handleGoAdmin = () => {
        navigate('/admin/user-management');
    };

    let themeIcon = '/darkmode.svg';
    let themeLabel = tx('다크 모드', 'Dark mode');
    if (theme === 'dark') {
        themeIcon = '/lightmode.svg';
        themeLabel = tx('라이트 모드', 'Light mode');
    }

    return (
        <>
            <div className={cx('user_search', { collapsed: !isOpen })}>
                <input className={cx('input_primary')} placeholder="Search" name="search" onChange={handleSearch} />
                <button className={cx('btn_primary_border')} onClick={() => setIsModalOpen(true)}>
                    <img src="/side-plus.svg" alt="+"  />
                    New workspaces
                </button>
                <NewQAModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleCreateQA}
                    size="md"
                    isLoading={createWorkspaceMutation.isPending}
                />
            </div>

            <nav className={cx('user_workspaces')}>
                {workspacesQA && <QAList workspaces={workspacesQA} isCollapsed={!isOpen} search={search} />}
            </nav>

            <nav className={cx('user_nav')}>
                <SidebarSummary
                    isCollapsed={!isOpen}
                    isActive={isSummaryActive}
                    onClick={handleCreateSummary}
                    disabled={createWorkspaceMutation.isPending}
                />
                <SidebarDocGen
                    isCollapsed={!isOpen}
                    isActive={isDocGenActive}
                    onClick={handleCreateDocGen}
                    disabled={createWorkspaceMutation.isPending}
                />

                {/* 관리자 이동 */}
                <button
                    type="button"
                    className={cx('user_item', { collapsed: !isOpen })}
                    onClick={handleGoAdmin}
                    title="관리자"
                >
                    <span
                        className={cx('icon_mask_md')}
                        style={{ WebkitMaskImage: 'url(/admin.svg)', maskImage: 'url(/admin.svg)' }}
                    />
                    <span className={cx('user_label_wrap', { collapsed: !isOpen })}>
                        <span>{tx('관리자', 'Admin')}</span>
                    </span>
                </button>

                {/* 테마 전환 */}
                <button
                    type="button"
                    className={cx('user_item', { collapsed: !isOpen })}
                    onClick={handleToggleTheme}
                    title={themeLabel}
                    aria-label={themeLabel}
                >
                    <span
                        className={cx('icon_mask_md')}
                        style={{ WebkitMaskImage: `url(${themeIcon})`, maskImage: `url(${themeIcon})` }}
                    />
                    <span className={cx('user_label_wrap', { collapsed: !isOpen })}>
                        <span>{themeLabel}</span>
                    </span>
                </button>

                {/* 언어 전환 */}
                <LanguageMenu variant="user" collapsed={!isOpen} />
            </nav>
        </>
    );
};

export default UserSidebar;
