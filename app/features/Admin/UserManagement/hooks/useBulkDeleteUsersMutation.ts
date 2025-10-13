import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";

export interface UseBulkDeleteUsersVariables {
    ids: number[];
    retiredAt?: string;
}

export function useBulkDeleteUsersMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["Admin-Users", "bulk-delete"],
        mutationFn: async (variables: UseBulkDeleteUsersVariables) => {
            const body = {
                ids: variables.ids,
                retired_at: variables.retiredAt,
            } as const;
            return api.v1
                .apiBulkDeleteV1AdminUsersBulkDeletePost(body)
                .then((r) => r.data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["Admin-Users"], exact: false });
        },
    });
}


