import { useMutation } from "@tanstack/react-query";
import api from "~/api"
import type { EnsureEvalBodyType } from "~/api/api";

export function useEnsureEvalMutation() {
    return useMutation({
        mutationKey: ['ensure-eval'],
        meta: { suppressGlobalLoading: true },
        mutationFn: async (body: EnsureEvalBodyType) => {
            const res = await api.v1.ensureEvalRouteV1TestLlmRunsEnsureUploadPost(body)
            return res.data;
        },
    })
}