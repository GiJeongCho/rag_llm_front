import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "~/api";

export interface SessionUser {
  user_id: number;
  role: "admin" | "user";
  username: string;
  name: string;
  department: string;
  position: string;
  security_level: number;
}

/**
 * 401(인증 실패)인지 판별 — 네트워크 에러·타임아웃 등은 false
 */
function isAuthError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const status = (err as any)?.response?.status;
  return status === 401;
}

/**
 * 세션 상태를 체크하고, 미인증 시 mock-company/login으로 리디렉션하는 훅
 *
 * - 네트워크 에러, 타임아웃 등 일시적 장애에서는 리다이렉트하지 않고 재시도
 * - 401(세션 만료/미인증)일 때만 로그인 페이지로 이동
 */
export const useSessionCheck = () => {
  const loggedRef = useRef(false);
  const { data, isError, error } = useQuery<SessionUser>({
    queryKey: ["session-info"],
    meta: {
      suppressGlobalLoading: true,
    },
    queryFn: async () => {
      try {
        const response = await api.v1.getSessionInfoV1SsoSessionInfoGet();
        return response.data;
      } catch (err) {
        throw err;
      }
    },
    // 401은 재시도할 필요 없지만, 네트워크 에러/타임아웃은 2번까지 재시도
    retry: (failureCount, err) => {
      if (isAuthError(err)) return false; // 401 → 바로 에러 처리
      return failureCount < 2; // 그 외 → 최대 2회 재시도
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
  });

  useEffect(() => {
    if (data && !loggedRef.current) {
      console.log("✅ [Session Check] userdata:", data);
      loggedRef.current = true;
    }
    if (isError && error) {
      if (isAuthError(error)) {
        // 401 → 세션 만료/미인증 확실 → 로그인으로 이동
        console.warn("🔒 [Session Check] 인증 실패(401), 로그인 페이지로 이동합니다.");
      window.location.href = "/mock-login";
      } else {
        // 네트워크 에러, 타임아웃, 500 등 → 리다이렉트하지 않고 경고만
        console.warn(
          "⚠️ [Session Check] 세션 확인 실패 (네트워크/서버 에러). 로그인 리다이렉트를 건너뜁니다.",
          error
        );
      }
    }
  }, [isError, error, data]);

  return {
    sessionData: data,
    user: data,
    isAdmin: data?.role === "admin",
    isAuthenticated: !isError && !!data,
    isChecking: !data && !isError,
  };
};