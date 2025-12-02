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
 * 세션 상태를 체크하고, 미인증 시 mock-company/login으로 리디렉션하는 훅
 */
export const useSessionCheck = () => {
  const loggedRef = useRef(false);
  const { data, isError, error } = useQuery<SessionUser>({
    queryKey: ["session-info"],
    queryFn: async () => {
      try {
        const response = await api.v1.getSessionInfoV1SsoSessionInfoGet();
        return response.data;
      } catch (err) {
        throw err;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
  });

  useEffect(() => {
    if (data && !loggedRef.current) {
      console.log("✅ [Session Check] userdata:", data);
      loggedRef.current = true;
    }
    if (isError) {
      // 세션이 없거나 만료된 경우 로그인 페이지로 리디렉션
    //   window.location.href = "http://localhost:3005/mock-company/login";
      window.location.href = "/mock-company/login";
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

