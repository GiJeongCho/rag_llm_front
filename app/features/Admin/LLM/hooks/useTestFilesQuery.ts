import { useQuery } from "@tanstack/react-query";
import api from "~/api";

export type TestFileItem = {
  name: string;
  size: number;
};

export const useTestFilesQuery = () => {
  return useQuery({
    queryKey: ["admin-llm", "test-files"],
    queryFn: async (): Promise<TestFileItem[]> => {
      const res = await api.v1.getFilesRouteV1TestLlmFilesGet();
      const data = res?.data;

      let items: any[] = [];
      // 1) 가장 흔한 케이스: 배열이 특정 키에 담겨옴
      if (Array.isArray(data?.files)) {
        items = data.files;
      } else if (Array.isArray(data?.items)) {
        items = data.items;
      } else if (Array.isArray(data?.data)) {
        items = data.data;
      } else if (Array.isArray(data?.val_data)) {
        items = data.val_data;
      } else if (Array.isArray(data)) {
        items = data;
      } else if (data && typeof data === "object") {
        // 2) 객체 맵 형태 { "fileA.pdf": 12345, "fileB.txt": 999 }
        const keys = Object.keys(data);
        const looksLikeMap = keys.every((k) => typeof (data as any)[k] === "number" || typeof (data as any)[k] === "string");
        if (looksLikeMap) {
          items = keys.map((k) => ({ name: k, size: (data as any)[k] }));
        }
      }

      const pickName = (x: any): string => {
        if (typeof x === "string") return x;
        const candidate =
          x?.name ||
          x?.fileName ||
          x?.filename ||
          x?.originalFileName ||
          x?.original_filename ||
          x?.key ||
          x?.path ||
          x?.id;
        if (typeof candidate === "string" && candidate.trim().length > 0) {
          return candidate;
        }
        return "";
      };

      const toNumber = (x: any): number => {
        const n = Number(x);
        if (Number.isFinite(n)) {
          return n;
        }
        return 0;
      };

      const mapped = items
        .map((x: any) => {
          const name = pickName(x);
          const size =
            toNumber(x?.size) ||
            toNumber(x?.length) ||
            toNumber(x?.bytes) ||
            toNumber(x?.byteSize) ||
            // 맵 형태에서 넘어온 경우
            (typeof x?.name === "string" && typeof x?.size === "string" ? toNumber(x.size) : 0);
          return { name, size };
        })
        .filter((x: TestFileItem) => x.name);

      return mapped;
    },
    staleTime: 30_000,
  });
};
