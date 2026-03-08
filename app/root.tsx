import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "./styles/index.scss";
import { QueryClient, QueryClientProvider, useIsFetching, useIsMutating } from "@tanstack/react-query";
import { useState } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";
import { I18nProvider } from "~/shared/lib/i18n/I18nProvider";
import ErrorComponent from "~/features/Error/Error";

export function ErrorBoundary() {

  const error = useRouteError();
  
  // 에러 로깅 (운영 환경에서도 에러 추적을 위해 필요할 수 있음)
  console.error(error);

  if (isRouteErrorResponse(error)) {
    const message = typeof error.data?.message === 'string' 
      ? error.data.message 
      : "요청을 처리하는 중 문제가 발생했습니다.";

    return (
      <ErrorComponent 
        code={error.status}
        title={error.statusText || "오류가 발생했습니다"}
        message={message}
      />
    );
  }
  // 2. 알 수 없는 자바스크립트 에러 (버그 등)
  let errorMessage = "알 수 없는 오류";
  if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  return (
    <ErrorComponent 
      code={500}
      title="시스템 오류가 발생했습니다"
      // message="잠시 후 다시 시도해주세요. 문제가 지속되면 관리자에게 문의하세요."
      // 개발 모드일 때만 실제 에러 내용 살짝 보여주기 (옵션)
      message={import.meta.env.DEV ? errorMessage : "잠시 후..."}
    />
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('theme');var t=s;if(!t){var m=window.matchMedia('(prefers-color-scheme:dark)');t=m.matches?'dark':'light'}if(t==='dark'){document.documentElement.setAttribute('data-theme','dark')}}catch(e){}})()`,
          }}
        />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <link
          href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100..900;1,100..900&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

import { useNavigation } from "react-router";
import Loading from "~/shared/ui/Loading/Loading"; 
import { useI18n } from "./shared/hooks/useI18n";

function GlobalLoading() {
  const { tx } = useI18n();
  const navigation = useNavigation();
  const isRouteLoading = navigation.state === "loading";
  
  // 1️⃣ meta.suppressGlobalLoading이 true인 쿼리는 제외
  const isQueryLoading = useIsFetching({
    predicate: (query) => !(query.meta as any)?.suppressGlobalLoading
  }) > 0;
  // 2️⃣ meta.suppressGlobalLoading이 true인 뮤테이션은 제외
  const isMutationLoading = useIsMutating({
    predicate: (mutation) => !(mutation.meta as any)?.suppressGlobalLoading
  }) > 0;
  
  // 라우트 이동 중이거나, 백그라운드에서 API 요청 중일 때 로딩 바 표시
  const isLoading = isRouteLoading || isQueryLoading || isMutationLoading;

  if (!isLoading) return null;

  return <Loading overlay message={tx("로딩 중...", "Loading...")} />;
}

export default function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5분
            retry: 1,
            refetchOnWindowFocus: false,
            // 💡 수정: 무조건 true가 아니라, 500번대 에러(서버 터짐)만 전역 에러로 보냄
            throwOnError: (error: any) => {
              const status = error?.response?.status;
              // 500 이상(서버 에러)일 때만 ErrorBoundary 표시
              return status >= 500;
            },
          },
          mutations: {
             // Mutation도 동일하게 적용
             throwOnError: (error: any) => {
              const status = error?.response?.status;
              return status >= 500;
            },
          }
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        {/*TODO AppLayout은 routes.ts로 옮겼어요 */}
        <GlobalLoading />
        {/*<AppLayout>*/}
        <Outlet />
        {/*</AppLayout>*/}
      </I18nProvider>
    </QueryClientProvider>
  );
}
