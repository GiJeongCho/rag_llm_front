import classNames from 'classnames/bind';
import { useEffect } from 'react';
import { useLocation } from 'react-router';
import UserSidebar from '~/features/User/Sidebar/UserSidebar';
import AdminSidebar from './AdminSidebar/AdminSidebar';
import styles from './Sidebar.module.scss';
import SidebarHeader from './SidebarHeader/SidebarHeader';
import { useSessionCheck } from '~/shared/hooks/useSessionCheck';

const cx = classNames.bind(styles);

type SidebarProps = {
    isOpen?: boolean;
    onToggle?: () => void;
};

const Sidebar = ({ isOpen = true, onToggle }: SidebarProps) => {
    const location = useLocation();
    const { isAdmin } = useSessionCheck();

    // admin 경로 이거나 수동으로 admin 모드일 때 AdminSidebar 표시
    const showAdminSidebar = location.pathname.startsWith('/admin');
    
    // 관리자 페이지 스코프를 문서 루트에 표시하여 전역 스타일에서 조건부 적용
    useEffect(() => {
        const root = document.documentElement;
        if (showAdminSidebar) {
            root.setAttribute('data-scope', 'admin');
        } else {
            root.removeAttribute('data-scope');
        }
    }, [showAdminSidebar]);

    // 테마는 전역 토글에서 제어하므로 여기서 강제 해제하지 않음
    return (
        <aside className={cx({ sidebar: true, sidebar_closed: !isOpen })}>
            <SidebarHeader isOpen={isOpen} onToggle={onToggle || (() => {})} isAdmin={showAdminSidebar} />
            {showAdminSidebar ? <AdminSidebar isOpen={isOpen} /> : <UserSidebar isOpen={isOpen} />}
            {/* 임시 토글 버튼 */}
            {isAdmin && (
                <button
                    className={cx('temp_toggle_btn', { collapsed: !isOpen })}
                    onClick={() =>{
                        if (location.pathname.startsWith('/admin')) {
                            window.location.href = '/';
                        } else {
                            window.location.href = '/admin/user-management';
                        }
                    }}
                    style={{
                        position: 'absolute',
                        bottom: '0.5rem',
                        left: '12rem',
                        width: '4rem',
                        height: '2rem',
                        borderRadius: '0.5rem',
                    }}>
                    {isOpen && <span>{showAdminSidebar ? 'USER' : 'ADMIN'}</span>}
                </button>
            )}
        </aside>
    );
};

export default Sidebar;
