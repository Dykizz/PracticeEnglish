import { useQuery } from "@tanstack/react-query";
import { writingSubmissionService } from "@/services/writing-submission-service";
import { WritingSubmissionParams, WritingType } from "@/types/practice";

export function useWritingSubmissions(params?: WritingSubmissionParams) {
  return useQuery({
    queryKey: ["writing-submissions", params],
    queryFn: () => writingSubmissionService.getSubmissions(params),
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useWritingSubmissionDetail(
  submissionId: string | null,
  type: WritingType = "essay"
) {
  return useQuery({
    queryKey: ["writing-submission-detail", submissionId, type],
    queryFn: () =>
      submissionId
        ? writingSubmissionService.getSubmissionDetail(submissionId, type)
        : null,
    enabled: Boolean(submissionId),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
