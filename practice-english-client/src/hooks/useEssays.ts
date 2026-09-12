import {
  useQuery,
  useMutation,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { essayService } from "@/services/essay-service";
import { EssayParams } from "@/types/essay";

export const ESSAYS_QUERY_KEY = ["essays"] as const;

export function useEssays(params: EssayParams) {
  return useQuery({
    queryKey: [
      ...ESSAYS_QUERY_KEY,
      {
        topicSlug: params.topicSlug,
        searchTerm: params.searchTerm,
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
      },
    ],
    queryFn: () => essayService.getEssays(params),
    placeholderData: keepPreviousData,
  });
}

export function useEssayDetail(id?: string) {
  return useQuery({
    queryKey: [...ESSAYS_QUERY_KEY, "detail", id],
    queryFn: () => essayService.getEssayDetail(id!),
    enabled: !!id,
  });
}

export function useEvaluateSentence() {
  return useMutation({
    mutationFn: ({
      essayId,
      payload,
    }: {
      essayId: string;
      payload: { sentenceId: string; userTranslation: string };
    }) => essayService.evaluateSentence(essayId, payload),
    onError: (err: Error) => {
      toast.error(err.message || "Không thể kết nối đến máy chủ chấm bài. Vui lòng thử lại sau.");
    },
  });
}

export function useEvaluateFullEssay() {
  return useMutation({
    mutationFn: ({
      essayId,
      payload,
    }: {
      essayId: string;
      payload: { userContent: string };
    }) => essayService.evaluateFullWriting(essayId, payload),
    onError: (err: Error) => {
      toast.error(err.message || "Không thể kết nối đến máy chủ chấm bài. Vui lòng thử lại sau.");
    },
  });
}

