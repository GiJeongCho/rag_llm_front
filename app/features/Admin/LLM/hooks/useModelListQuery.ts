import { useQuery } from "@tanstack/react-query";
import api from "~/api";

export type ModelListItem = {
    name: string;
    kind: "base" | "finetuned" | "unknown";
    loaded: boolean;
    createdAt?: string;
};

export const useModelListQuery = (category: "all" | "base" | "qa" | "doc_gen" | "summary"| "Business_Trip_Plan"| "Business_Trip_Report"|"Meeting_Minutes") => {
    return useQuery({
        queryKey: ["admin-llm", "model-list", category],
        queryFn: async () => {
            const res = await api.v1.modelListV1AdminLlmSettingsModelListGet({ category });
            const data = res.data as any;

            let items: any[] = [];
            if (Array.isArray(data?.models)) {
                items = data.models;
            } else if (Array.isArray(data?.items)) {
                items = data.items;
            } else if (Array.isArray(data)) {
                items = data;
            }

            const mapped: ModelListItem[] = items.map((x: any) => {
                const name = x.modelName || x.name || x.id || "";
                let loaded = false;
                if (typeof x.loaded === "boolean") {
                    loaded = x.loaded;
                } else if (typeof x.isLoaded === "boolean") {
                    loaded = x.isLoaded;
                } else if (typeof x.status === "string") {
                    const s = String(x.status).toLowerCase();
                    if (s.indexOf("load") >= 0 && s.indexOf("un") === -1) {
                        loaded = true;
                    }
                }

                let kind: "base" | "finetuned" | "unknown" = "unknown";
                if (x.type === "base" || x.category === "all" || x.isBase === true) {
                    kind = "base";
                } else if (x.type === "finetuned" || x.isFineTuned === true) {
                    kind = "finetuned";
                }

                const createdAt = x.createdAt || x.created_at || x.date || undefined;

                return { name, kind, loaded, createdAt };
            });

            return mapped;
        },
        staleTime: 30_000,
    });
};


