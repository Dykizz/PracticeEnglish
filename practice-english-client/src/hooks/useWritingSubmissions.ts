import { useQuery } from "@tanstack/react-query";
import { writingSubmissionService } from "@/services/writing-submission-service";
import { ArticleSubmissionParams } from "@/types/article";

export function useWritingSubmissions(
  params?: ArticleSubmissionParams,
  enabled = true
) {
  return useQuery({
    queryKey: ["writing-submissions", params],
    queryFn: () => writingSubmissionService.getSubmissions(params),
    enabled,
    staleTime: 1000 * 30, // 30 giây
  });
}

export function useWritingSubmissionDetail(submissionId: string | null) {
  return useQuery({
    queryKey: ["writing-submission-detail", submissionId],
    queryFn: () =>
      submissionId
        ? writingSubmissionService.getSubmissionDetail(submissionId)
        : null,
    enabled: Boolean(submissionId),
    staleTime: 1000 * 60 * 5, // 5 phút
  });
}
