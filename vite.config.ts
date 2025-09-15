import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "node:path";

export default defineConfig({
  plugins: [reactRouter(), tsconfigPaths()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "app"),
      "@styles": path.resolve(__dirname, "app/styles"),
      "katex/dist/katex.min.css": path.resolve(
        __dirname,
        "app/styles/empty.css"
      ),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: "modern-compiler",
        loadPaths: [
          path.resolve(__dirname, "app"),
          path.resolve(__dirname, "app/styles"),
        ],
      },
    },
  },
  ssr: {
    // Server Side Rendering 시 외부 라이브러리 제외
    noExternal: ["streamdown", "rehype-katex", "katex", "shiki"],
  },
  server: {
    proxy: {
      "/v1": {
        target: "http://localhost:3005",
        // target: "http://localhost:3008",
        // target: "http://localhost:3007",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
