import { useMutation } from "@tanstack/react-query";
import api from "~/api";
import type { TempCleanupBodyType } from "~/api/api";

const useTempCleanupMutation = () => {
  return useMutation({
    mutationKey: ["document", "temp-cleanup"],
    mutationFn: async (data: TempCleanupBodyType) =>
      api.v1
        .tempCleanupEndpointV1DocumentDeleteTemporaryDelete(data)
        .then((res) => res.data),
  });
};

export default useTempCleanupMutation;
