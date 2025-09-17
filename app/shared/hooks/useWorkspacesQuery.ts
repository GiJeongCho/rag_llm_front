import { useQuery } from "@tanstack/react-query";
import api from "../../api";

const useWorkspacesQAQuery = () => {
  return useQuery({
    queryKey: ["workspaces-qa"],
    queryFn: () =>
      api.v1
        .listAllWorkspacesV1WorkspacesGet()
        .then((res) =>
          res.data.workspaces.filter((workspace) => workspace.category === "qa")
        ),
  });
};
const useWorkspacesDocGenQuery = () => {
  return useQuery({
    queryKey: ["workspaces-docgen"],
    queryFn: () =>
      api.v1
        .listAllWorkspacesV1WorkspacesGet()
        .then((res) =>
          res.data.workspaces.filter(
            (workspace) => workspace.category === "doc_gen"
          )
        ),
  });
};

const useWorkspacesSummaryQuery = () => {
  return useQuery({
    queryKey: ["workspaces-summary"],
    queryFn: () =>
      api.v1
        .listAllWorkspacesV1WorkspacesGet()
        .then((res) =>
          res.data.workspaces.filter(
            (workspace) => workspace.category === "summary"
          )
        ),
  });
};

export {
  useWorkspacesQAQuery,
  useWorkspacesDocGenQuery,
  useWorkspacesSummaryQuery,
};
