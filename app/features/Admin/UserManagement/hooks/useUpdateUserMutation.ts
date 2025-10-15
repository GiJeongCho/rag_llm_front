import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";
import type { UserUpdateInType } from "~/api/api";

export function useUpdateUserMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["Admin-Users", "update"],
        mutationFn: async (variables: { userId: number; data: UserUpdateInType }) => {
            return api.v1.apiUpdateUserV1AdminUsersUserIdPatch(variables.userId, variables.data).then((r) => r.data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["Admin-Users"], exact: false });
        },
    });
}


