import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "./styles/index.scss";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";
import { I18nProvider } from "~/shared/lib/i18n/I18nProvider";

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <div className="error-container">
        <h1>앗! 오류가 발생했습니다</h1>
        <p>상태: {error.status}</p>
        <p>{error.statusText}</p>
        {error.data?.message && <p>{error.data.message}</p>}
      </div>
    );
  }
  return (
    <div className="error-container">
      <h1>예상치 못한 오류가 발생했습니다</h1>
      <p>잠시 후 다시 시도해주세요.</p>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
