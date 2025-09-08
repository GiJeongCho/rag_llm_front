import { useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { BodyUploadEndpointV1DocumentUploadPostType } from "~/api/api";

export type FileUploadVariables = {
  file: File;
  workspaces?: string[] | null;
};

export type UseFileUploadMutationOptions = {
  defaultWorkspaces?: string[] | null;
};

const useFileUploadMutation = (options?: UseFileUploadMutationOptions) => {
  const defaultWorkspaces = options?.defaultWorkspaces || null;
  const keyWorkspaces = Array.isArray(defaultWorkspaces) ? defaultWorkspaces.join(",") : null;

  return useMutation({
    mutationKey: ["document-upload", keyWorkspaces],
    mutationFn: async (variables: FileUploadVariables) => {
      const addToWorkspacesSource = Array.isArray(variables.workspaces)
        ? variables.workspaces
        : defaultWorkspaces;

      const body: BodyUploadEndpointV1DocumentUploadPostType = {
        file: variables.file,
        addToWorkspaces: Array.isArray(addToWorkspacesSource) && addToWorkspacesSource.length > 0
          ? addToWorkspacesSource.join(",")
          : null,
      };
      console.log("body", body);

      const response = await api.v1.uploadEndpointV1DocumentUploadPost(body);
      console.log("response", response.data);
      return response.data as unknown;
    },
  });
};

export default useFileUploadMutation;[]