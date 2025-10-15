import { useMutation } from "@tanstack/react-query";
import api from "~/api";

export function useCheckUsernameAvailability() {
    return useMutation({
        mutationKey: ["Admin-Users", "check-username"],
        mutationFn: async (username: string) => {
            const res = await api.v1.apiListUsersV1AdminUsersListGet({
                q: username,
                page: 1,
                page_size: 200,
                active_only: false,
            });
            const items = (res.data?.items as any[]) || [];
            const exists = items.some((u) => u.username === username);
            return { exists } as { exists: boolean };
        },
    });
}


