import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import api from "~/api";
import styles from "./MockLoginPage.module.scss";
import classNames from "classnames/bind";
import type { BodyCompanyLoginMockCompanyLoginPostType } from "~/api/api";

const cx = classNames.bind(styles);

/**
 * Mock 회사 로그인 페이지
 * SSO 시스템 테스트용 로그인 페이지
 */
const MockLoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // 개발용 계정 정보 (실제로 백엔드에 등록된 계정만 표시)
  // 프로덕션에서는 이 섹션을 제거하거나 환경변수로 제어
  const isDevelopment = import.meta.env.DEV;
  const quickLoginAccounts = isDevelopment ? [
    { username: "admin", password: "admin123", role: "관리자" },
    { username: "user", password: "user123", role: "일반 사용자" },
  ] : [];

  const loginMutation = useMutation({
    mutationFn: async (data: BodyCompanyLoginMockCompanyLoginPostType) => {
      console.log("🔐 로그인 시도:", data);
      try {
        const response = await api.mockCompany.companyLoginMockCompanyLoginPost(data);
        console.log("✅ Mock 로그인 응답:", response);
        
        const responseData = response.data;
        let token: string | null = null;
        
        // 1. JSON 응답에서 토큰 추출
        if (typeof responseData === 'object' && responseData.sso_token) {
          token = responseData.sso_token;
          console.log("🎫 JWT 토큰 추출 성공 (JSON)");
        }
        // 2. HTML 응답에서 토큰 추출
        else if (typeof responseData === 'string' && responseData.includes('token')) {
          const tokenMatch = responseData.match(/'token':\s*'([^']+)'/);
          if (tokenMatch && tokenMatch[1]) {
            token = tokenMatch[1];
            console.log("🎫 JWT 토큰 추출 성공 (HTML)");
          }
        }
        
        // 토큰이 있으면 SSO 로그인 실행
        if (token) {
          console.log("🔐 SSO 로그인 시도 중...");
          const ssoResponse = await api.v1.ssoLoginV1SsoLoginPost({ token });
          console.log("✅ SSO 로그인 성공:", ssoResponse);
          return ssoResponse.data;
        }
        
        // 토큰이 없으면 원본 응답 반환 (이미 세션이 생성된 경우)
        return responseData;
      } catch (error: any) {
        console.error("❌ 로그인 에러:", {
          status: error?.response?.status,
          statusText: error?.response?.statusText,
          data: error?.response?.data,
          message: error?.message,
        });
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("✅ 로그인 완료, 홈으로 리디렉션 중...", data);
      // 로그인 성공 시 홈으로 리디렉션
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    },
    onError: (err: any) => {
      console.error("❌ 로그인 실패:", err);
      const errorMessage = 
        err?.response?.data?.detail || 
        err?.response?.data?.message ||
        err?.message ||
        "로그인에 실패했습니다. 아이디와 비밀번호를 확인해주세요.";
      setError(errorMessage);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username || !password) {
      setError("아이디와 비밀번호를 입력해주세요.");
      return;
    }

    loginMutation.mutate({ username, password });
  };

  // 빠른 로그인 (테스트 계정)
  const handleQuickLogin = (testUsername: string, testPassword: string) => {
    setError(null);
    setUsername(testUsername);
    setPassword(testPassword);
    loginMutation.mutate({ username: testUsername, password: testPassword });
  };

  return (
    <div className={cx("mock-login")}>
      <div className={cx("mock-login_card")}>
        <div className={cx("mock-login_header")}>
          <img 
            src="/coreiq-logo-light.svg" 
            alt="CoreIQ Logo" 
            className={cx("mock-login_logo")}
          />
          <h1 className={cx("mock-login_title")}>CoreIQ 로그인</h1>
          <p className={cx("mock-login_subtitle")}>회사 계정으로 로그인하세요</p>
        </div>

        <form onSubmit={handleSubmit} className={cx("mock-login_form")}>
          <div className={cx("mock-login_field")}>
            <label htmlFor="username" className={cx("mock-login_label")}>
              사용자 ID
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={cx("mock-login_input")}
              placeholder="사용자 ID를 입력하세요"
              disabled={loginMutation.isPending}
            />
          </div>

          <div className={cx("mock-login_field")}>
            <label htmlFor="password" className={cx("mock-login_label")}>
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cx("mock-login_input")}
              placeholder="비밀번호를 입력하세요"
              disabled={loginMutation.isPending}
            />
          </div>

          {error && (
            <div className={cx("mock-login_error")}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className={cx("mock-login_button")}
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "로그인 중..." : "로그인"}
          </button>
        </form>

        {isDevelopment && quickLoginAccounts.length > 0 && (
          <>
            <div className={cx("mock-login_divider")}>
              <span>또는</span>
            </div>

            <div className={cx("mock-login_test-accounts")}>
              <p className={cx("mock-login_test-title")}>개발용 빠른 로그인</p>
              <div className={cx("mock-login_test-buttons")}>
                {quickLoginAccounts.map((account) => (
                  <button
                    key={account.username}
                    onClick={() => handleQuickLogin(account.username, account.password)}
                    className={cx("mock-login_test-button")}
                    disabled={loginMutation.isPending}
                  >
                    <div className={cx("mock-login_test-button-content")}>
                      <span className={cx("mock-login_test-username")}>{account.username}</span>
                      <span className={cx("mock-login_test-role")}>{account.role}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className={cx("mock-login_footer")}>
          <p className={cx("mock-login_info")}>
            등록된 회사 계정으로만 로그인이 가능합니다.
            {isDevelopment && (
              <>
                <br />
                <span className={cx("mock-login_dev-notice")}>
                  (개발 환경: 위 빠른 로그인 버튼을 사용하세요)
                </span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MockLoginPage;

