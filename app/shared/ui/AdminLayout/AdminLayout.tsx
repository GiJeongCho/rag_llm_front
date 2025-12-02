// app/shared/ui/AdminLayout/AdminLayout.tsx
import { Outlet, useNavigate } from "react-router";
import { useEffect } from "react";
import { useSessionCheck } from "~/shared/hooks/useSessionCheck";
import classNames from "classnames/bind";
import Loading from "../Loading/Loading";

// const cx = classNames.bind(styles);

/**
 * Admin 전용 Layout
 * role이 'admin'인 사용자만 접근 가능
 */
const AdminLayout = () => {
  const navigate = useNavigate();
  const { isAdmin, isAuthenticated, isChecking } = useSessionCheck();

  useEffect(() => {
    // 로그인은 되어있지만 admin이 아닌 경우
    if (isAuthenticated && !isChecking && !isAdmin) {
      alert("관리자만 접근할 수 있습니다.");
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isChecking, isAdmin, navigate]);

  // 권한 체크 중
  if (isChecking) {
    return (
      <Loading message="권한 확인 중..." />
    );
  }

  // Admin만 여기까지 도달
  return <Outlet />;
};

export default AdminLayout;