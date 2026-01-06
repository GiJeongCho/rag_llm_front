import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "./styles/index.scss";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";
import { I18nProvider } from "~/shared/lib/i18n/I18nProvider";
import Error from "~/features/Error/Error";


export function ErrorBoundary() {

  const error = useRouteError();
  
  if (isRouteErrorResponse(error)) {
    return (
      <Error 
        code={error.status}
        title={error.statusText || "오류가 발생했습니다"}
        message={error.data?.message || "요청을 처리하는 중 문제가 발생했습니다."}
      />
    );
  }
  // 2. 알 수 없는 자바스크립트 에러 (버그 등)
  let errorMessage = "알 수 없는 오류";
  if (error instanceof Error) {
    errorMessage = (error as Error).message;
  }
  return (
    <Error 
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

export default function App() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5분
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        {/*TODO AppLayout은 routes.ts로 옮겼어요 */}
        {isLoading && <div className="loading-bar" />}
        {/*<AppLayout>*/}
        <Outlet />
        {/*</AppLayout>*/}
      </I18nProvider>
    </QueryClientProvider>
  );
}
