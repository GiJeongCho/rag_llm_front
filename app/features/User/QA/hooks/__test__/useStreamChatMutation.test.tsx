
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import MockAdapter from "axios-mock-adapter";
import api from "~/api";
import useStreamChatStream from "../useStreamChatStream";
import { describe, it, expect } from "vitest";

describe("useStreamChatStream", () => {
  it("mutateAsync 성공 시 응답 데이터를 반환한다", async () => {
    const slug = "ws-1";
    const threadSlug = "th-1";
    const mock = new MockAdapter(api.instance);

    mock
      .onPost(/\/v1\/workspace\/ws-1\/thread\/th-1\/stream-chat(\?.*)?$/)
      .reply((config) => {
        const body = JSON.parse(config.data || "{}");
        if (!body?.message) return [400, { error: "message required" }];
        return [
          200,
          {
            sessionId: "sess-123",
            message: body.message,
            slug,
            threadSlug,
            category: "qna",
          },
        ];
      });

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(
      () => useStreamChatStream({ slug, threadSlug, category: "qna" }),
      { wrapper }
    );

    const data = await result.current.mutateAsync({ message: "Hello" });

    await waitFor(() => {
      // 성공 상태 전환 확인
      if (!result.current.isSuccess) throw new Error("not success yet");
    });

    expect(data).toMatchObject({
      message: "Hello",
      slug,
      threadSlug,
      category: "qna",
    });

    mock.restore();
  });
});