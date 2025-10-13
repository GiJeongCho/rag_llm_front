import {
  mutationOptions,
  useMutation,
  type UseMutationOptions,
} from "@tanstack/react-query";
import api from "~/api";
import type { BodyUploadEndpointV1DocumentUploadPostType } from "~/api/api";

export type FileUploadVariables = {
  files: File[];
  workspaces?: string[] | null;
};

export type UseFileUploadMutationOptions = {
  defaultWorkspaces?: string[] | null;
};

export type FileUploadResponse = unknown;

const useFileUploadMutation = (
  options?: UseFileUploadMutationOptions,
  mutationOptions?: UseMutationOptions<
    FileUploadResponse,
    Error,
    FileUploadVariables
  >
) => {
  const defaultWorkspaces = options?.defaultWorkspaces || null;
  const keyWorkspaces = Array.isArray(defaultWorkspaces)
    ? defaultWorkspaces.join(",")
    : null;

  return useMutation({
    mutationKey: ["document-upload", keyWorkspaces],
    mutationFn: async (variables: FileUploadVariables) => {
      const addToWorkspacesSource = Array.isArray(variables.workspaces)
        ? variables.workspaces
        : defaultWorkspaces;

      const filesToSend = Array.isArray(variables.files) ? variables.files : [];
      if (filesToSend.length === 0) {
        throw new Error("No files provided");
      }

      const body: BodyUploadEndpointV1DocumentUploadPostType = {
        files: filesToSend,
        addToWorkspaces:
          Array.isArray(addToWorkspacesSource) &&
          addToWorkspacesSource.length > 0
            ? addToWorkspacesSource.join(",")
            : null,
      };

      const response = await api.v1.uploadEndpointV1DocumentUploadPost(body);
      return response.data as unknown;
    },
    ...mutationOptions,
  });
};

export default useFileUploadMutation;
