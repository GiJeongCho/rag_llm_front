import { useQuery } from "@tanstack/react-query";
import api from "~/api";
import type { RoutersAdminManageUserApiListResponseType } from "~/api/api";

export interface AdminUsersListFilters {
    department?: string | null;
    position?: string | null;
    q?: string | null;
    active_only?: boolean;
    page?: number;
    page_size?: number;
    sort?: string;
}

export function useAdminUsersListQuery(filters: AdminUsersListFilters) {
    const { department, position, q, active_only, page, page_size, sort } = filters;

    return useQuery({
        queryKey: [
            "Admin-Users",
            department ?? "",
            position ?? "",
            q ?? "",
            Boolean(active_only),
            page ?? 1,
            page_size ?? 20,
            sort ?? "-created_at",
        ],
        queryFn: async () =>
            api.v1.apiListUsersV1AdminUsersListGet({
                department: department ?? undefined,
                position: position ?? undefined,
                q: q ?? undefined,
                active_only,
                page,
                page_size,
                sort,
            }).then((r) => r.data as RoutersAdminManageUserApiListResponseType),
        enabled: true,
    });
}


