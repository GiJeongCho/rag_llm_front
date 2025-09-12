import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "node:path";

export default defineConfig({
  plugins: [reactRouter(), tsconfigPaths()],
  resolve: {
    alias: {
      "katex/dist/katex.min.css": path.resolve(
        __dirname,
        "app/styles/empty.css"
      ),
    },
  },
  ssr: {
    noExternal: ["streamdown", "rehype-katex", "katex", "shiki"],
  },
  server: {
    proxy: {
      "/v1": {
        target: "http://localhost:3005",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
