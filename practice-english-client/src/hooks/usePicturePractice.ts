import {
  useQuery,
  useMutation,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { picturePracticeService } from "@/services/picture-practice-service";
import {
  EvaluatePictureSentenceRequest,
  PictureSetParams,
} from "@/types/picture-practice";

export const PICTURE_PRACTICE_QUERY_KEY = ["picture-practice"] as const;

export function usePicturePracticeSets(params: PictureSetParams) {
  return useQuery({
    queryKey: [
      ...PICTURE_PRACTICE_QUERY_KEY,
      {
        topicSlug: params.topicSlug,
        searchTerm: params.searchTerm,
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
      },
    ],
    queryFn: () => picturePracticeService.getPracticeSets(params),
    placeholderData: keepPreviousData,
  });
}

export function usePicturePracticeDetail(id?: string) {
  return useQuery({
    queryKey: [...PICTURE_PRACTICE_QUERY_KEY, "detail", id],
    queryFn: () => picturePracticeService.getPracticeSetDetail(id!),
    enabled: !!id,
  });
}

export function useEvaluatePictureSentence() {
  return useMutation({
    mutationFn: ({
      setId,
      payload,
    }: {
      setId: string;
      payload: EvaluatePictureSentenceRequest;
    }) => picturePracticeService.evaluateSentence(setId, payload),
    onError: (err: Error) => {
      toast.error(
        err.message ||
          "Không thể kết nối đến máy chủ chấm bài. Vui lòng thử lại sau.",
      );
    },
  });
}
