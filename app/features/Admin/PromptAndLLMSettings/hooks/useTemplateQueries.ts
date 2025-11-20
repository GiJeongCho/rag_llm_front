import { useQuery } from "@tanstack/react-query";
import api from "~/api";
import type {
  RoutersCommonsDocGenTemplatesTemplateListResponseType,
  RoutersCommonsQnaTemplatesTemplateListResponseType,
  RoutersCommonsSummaryTemplatesTemplateListResponseType,
} from "~/api/api";

export const useDocGenTemplatesAll = (enabled = true) => {
  return useQuery<RoutersCommonsDocGenTemplatesTemplateListResponseType>({
    queryKey: ["templates", "doc_gen", "all"],
    enabled,
    queryFn: async () => {
      const res = await api.v1.listDocGenTemplatesAllRouteV1DocGenTemplatesAllGet();
      return res.data;
    },
  });
};

export const useQaTemplatesAll = (enabled = true) => {
  return useQuery<RoutersCommonsQnaTemplatesTemplateListResponseType>({
    queryKey: ["templates", "qna", "all"],
    enabled,
    queryFn: async () => {
      const res = await api.v1.listQnaTemplatesAllRouteV1QnaTemplatesAllGet();
      return res.data;
    },
  });
};

export const useSummaryTemplatesAll = (enabled = true) => {
  return useQuery<RoutersCommonsSummaryTemplatesTemplateListResponseType>({
    queryKey: ["templates", "summary", "all"],
    enabled,
    queryFn: async () => {
      const res = await api.v1.listSummaryTemplatesRouteV1SummaryTemplatesAllGet();
      return res.data;
    },
  });
};


