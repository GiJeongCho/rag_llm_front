import { useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { TempCleanupBodyType } from "~/api/api";

const useDeleteUserDocumentsMutation = () => {
  return useMutation({
    mutationKey: ["document", "cleanup"],
    mutationFn: async (data: TempCleanupBodyType) =>
      api.v1
        .tempCleanupEndpointV1DocumentDeleteDocumentsDelete(data)
        .then((res) => res.data),
  });
};

export default useDeleteUserDocumentsMutation;
