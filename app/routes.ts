import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/Home.tsx"),
  route(
    "/workspace/:slug/thread/:threadSlug/chats",
    "routes/(app)/Workspace/$slug.Thread.$threadSlug.Chats.tsx"
  ),
] satisfies RouteConfig;