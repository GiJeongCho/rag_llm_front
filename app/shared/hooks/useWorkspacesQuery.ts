import { useQuery } from "@tanstack/react-query";
import api from "../api";

const useWorkspacesQuery = () => {
  return useQuery({
    queryKey: ['workspaces'],
    queryFn: () => api.v1.listAllWorkspacesV1WorkspacesGet().then(res => res.data.workspaces),
  })
}

export default useWorkspacesQuery;