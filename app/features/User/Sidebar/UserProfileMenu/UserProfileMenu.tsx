import { useEffect, useMemo, useState } from 'react';
import classNames from 'classnames/bind';
import ContextMenu from '~/shared/ui/ContextMenu/ContextMenu';
import styles from './UserProfileMenu.module.scss';
import { useNavigate, useLocation } from 'react-router';
import { useSessionCheck } from '~/shared/hooks/useSessionCheck';
import useI18n from '~/shared/hooks/useI18n';
import LanguageMenu from '~/shared/ui/LanguageMenu/LanguageMenu';
import { useAvatar } from '~/shared/hooks/useAvatar';
import api from '~/api';
import { ArrowRightStartOnRectangleIcon } from '@heroicons/react/20/solid';

const cx = classNames.bind(styles);

type UserProfileMenuProps = {
    collapsed?: boolean;
};

type ThemeMode = 'light' | 'dark';

const AVATAR_MAX = 11;
const AVATAR_KEY = 'user_avatar_index';
const AVATAR_TEXT_ONLY_KEY = 'user_avatar_text_only';

const UserProfileMenu = ({ collapsed = false }: UserProfileMenuProps) => {
    const { user, isAdmin } = useSessionCheck();
    const { tx } = useI18n();
    const navigate = useNavigate();
    const location = useLocation();

    // 이름 파생
    const displayName = useMemo(() => {
        if (user && user.name) {
            return user.name;
        }
        return tx('사용자', 'User');
    }, [user, tx]);

    const firstInitial = useMemo(() => {
        if (displayName && displayName.length > 0) {
            return displayName[0];
        }
        return 'U';
    }, [displayName]);

    // 테마
    const [theme, setTheme] = useState<ThemeMode>('light');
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

    const applyTheme = (mode: ThemeMode) => {
        const root = document.documentElement;
        if (mode === 'dark') {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }
    };
    const toggleTheme = () => {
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

    // 아바타
    const { avatarIndex, initialOnly, setAvatarIndex, setInitialOnly } = useAvatar();
    const [spinning, setSpinning] = useState(false);

    const onAvatarClick = () => {
        if (initialOnly) {
            setInitialOnly(false);
            setSpinning(true);
            window.setTimeout(() => setSpinning(false), 600);
            return;
        }
        let next = avatarIndex + 1;
        if (next > AVATAR_MAX) {
            next = 1;
        }
        setAvatarIndex(next);
        setSpinning(true);
        window.setTimeout(() => {
            setSpinning(false);
        }, 600);
    };

    const onCloseAvatar = () => {
        setInitialOnly(true);
    };

    const goAdminOrUser = () => {
        // 현재 라우트 기준 토글 이동
        if (location.pathname.startsWith('/admin')) {
            navigate('/');
        } else {
            navigate('/admin/user-management');
        }
    };

    const adminUserLabel = useMemo(() => {
        if (location.pathname.startsWith('/admin')) {
            return tx('사용자', 'User');
        }
        return tx('관리자', 'Admin');
    }, [location.pathname, tx]);

    let adminUserIcon = '/admin.svg';
    if (location.pathname.startsWith('/admin')) {
        adminUserIcon = '/user.svg';
    }

    // Trigger
    const renderTriggerLabel = () => {
        if (collapsed) {
            return null;
        }
        return (
            <div className={cx('label_area')}>
                <div className={cx('name')}>{displayName}</div>
                <div className={cx('role')}>{isAdmin ? tx('관리자', 'Admin') : tx('사용자', 'User')}</div>
            </div>
        );
    };

    const renderTriggerAvatar = () => {
        if (initialOnly) {
            return <div className={cx('avatar_initial')}>{firstInitial}</div>;
        }
        const src = `/userpicture${avatarIndex}.png`;
        const cls = cx('avatar_img', { spinning });
        return <img className={cls} src={src} alt="avatar" />;
    };
    const handleLogout = async () => {
        try {
            await api.v1.logoutV1SsoLogoutPost();
            window.location.href = '/mock-login'; 
        } catch (error) {
            console.error('Logout failed:', error);
            alert(tx('로그아웃에 실패했습니다.', 'Logout failed.'));
        }
    };

    const trigger = (
        <div className={cx('profile_trigger', { collapsed })}>
            {renderTriggerAvatar()}
            {renderTriggerLabel()}
        </div>
    );

    // Panel
    const themeIcon = theme === 'dark' ? '/lightmode.svg' : '/darkmode.svg';
    const themeLabel = theme === 'dark' ? tx('라이트 모드', 'Light mode') : tx('다크 모드', 'Dark mode');

    return (
        <ContextMenu trigger={trigger} position="top start" className={cx('profile_menu')}>
            {({ close }) => (
                <div className={cx('panel')}>
                    <div className={cx('panel_header')}>
                        <button type="button" className={cx('close_btn')} onClick={onCloseAvatar} aria-label="close-initial-only">
                            <span className={cx('close_icon')} aria-hidden="true">×</span>
                        </button>
                        <button type="button" className={cx('avatar_button')} onClick={onAvatarClick} aria-label="cycle-avatar">
                            {initialOnly ? (
                                <div className={cx('avatar_initial', 'large')}>{firstInitial}</div>
                            ) : (
                                <img className={cx('avatar_img', 'large', { spinning })} src={`/userpicture${avatarIndex}.png`} alt="avatar-large" />
                            )}
                        </button>
                        <div className={cx('user_meta')}>
                            <div className={cx('user_id')}>{user ? `${user.username}` : 'user(id)'}</div>
                            <div className={cx('user_name')}>{displayName}</div>
                        </div>
                    </div>

                    <hr className={cx('divider')} />

                    <div className={cx('menu_list')}>
                        {(isAdmin || location.pathname.startsWith('/admin')) && (
                            <button type="button" className={cx('menu_item')} onClick={goAdminOrUser}>
                                <span className={cx('icon_mask_md')} style={{ WebkitMaskImage: `url(${adminUserIcon})`, maskImage: `url(${adminUserIcon})` }} />
                                <span className={cx('menu_label')}>{adminUserLabel}</span>
                            </button>
                        )}

                        <button type="button" className={cx('menu_item')} onClick={toggleTheme} title={themeLabel} aria-label={themeLabel}>
                            <span className={cx('icon_mask_md')} style={{ WebkitMaskImage: `url(${themeIcon})`, maskImage: `url(${themeIcon})` }} />
                            <span className={cx('menu_label')}>{themeLabel}</span>
                        </button>
                        <LanguageMenu variant="user" collapsed={false} triggerClassName={cx('menu_item')} />
                        <div className={cx('divider')} />
                        <button type="button" className={cx('menu_item', 'logout')} onClick={handleLogout}>
                            <ArrowRightStartOnRectangleIcon className={cx('icon_md')} style={{ width: '15px', height: '15px' }} />
                            <span className={cx('menu_label')}>{tx('로그아웃', 'Log out')}</span>
                        </button>
                    </div>

                    
                </div>
            )}
        </ContextMenu>
    );
};

export default UserProfileMenu;
