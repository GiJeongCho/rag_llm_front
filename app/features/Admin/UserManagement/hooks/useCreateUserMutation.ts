import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "~/api";
import type { UserCreateInType } from "~/api/api";

export function useCreateUserMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["Admin-Users", "create"],
        mutationFn: async (data: UserCreateInType) => {
            return api.v1.apiCreateUserV1AdminUsersPost(data).then((r) => r.data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["Admin-Users"], exact: false });
        },
    });
}


