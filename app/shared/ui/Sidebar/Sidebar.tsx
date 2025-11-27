import classNames from 'classnames/bind';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import UserSidebar from '~/features/User/Sidebar/UserSidebar';
import AdminSidebar from './AdminSidebar/AdminSidebar';
import styles from './Sidebar.module.scss';
import SidebarHeader from './SidebarHeader/SidebarHeader';
// import useAuthQuery from "~/shared/hooks/useAuthQuery"; // 나중에 추가

const cx = classNames.bind(styles);

type SidebarProps = {
    isOpen?: boolean;
    onToggle?: () => void;
};

const Sidebar = ({ isOpen = true, onToggle }: SidebarProps) => {
    const location = useLocation();
    const navigate = useNavigate();
    // TODO: 나중에 실제 권한 확인 로직 추가
    // const { data: authData, isLoading } = useAuthQuery();
    const [isAdmin, setIsAdmin] = useState(false); // 임시로 false 설정 (나중에 실제 권한으로 변경)

    // admin 경로 이거나 수동으로 admin 모드일 때 AdminSidebar 표시
    const showAdminSidebar = location.pathname.startsWith('/admin') || isAdmin;

    const handleToggleSidebar = () => {
        if (showAdminSidebar) {
            setIsAdmin(false); // Admin에서 User로: 홈으로 이동하고 Admin 모드 해제
            if (location.pathname.startsWith('/admin')) {
                navigate('/');
            }
        } else {
            setIsAdmin(true); // User에서 Admin으로: Admin 모드 활성화하고 관리 페이지로 이동
            navigate('/admin/user-management');
        }
    };

    // 관리자 페이지 스코프를 문서 루트에 표시하여 전역 스타일에서 조건부 적용
    useEffect(() => {
        const root = document.documentElement;
        if (showAdminSidebar) {
            root.setAttribute('data-scope', 'admin');
        } else {
            root.removeAttribute('data-scope');
        }
    }, [showAdminSidebar]);

    // 관리자 영역을 벗어나면 전역 다크 테마 속성 제거(사용자 영역은 항상 라이트 유지)
    useEffect(() => {
        if (!showAdminSidebar) {
            const root = document.documentElement;
            root.removeAttribute('data-theme');
        }
    }, [showAdminSidebar]);

    return (
        <aside className={cx({ sidebar: true, sidebar_closed: !isOpen })}>
            <SidebarHeader isOpen={isOpen} onToggle={onToggle || (() => {})} isAdmin={showAdminSidebar} />
            {showAdminSidebar ? <AdminSidebar isOpen={isOpen} /> : <UserSidebar isOpen={isOpen} />}
            {/* 임시 토글 버튼 */}
            <button
                className={cx('temp_toggle_btn', { collapsed: !isOpen })}
                onClick={handleToggleSidebar}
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
        </aside>
    );
};

export default Sidebar;
