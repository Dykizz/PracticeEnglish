import { useQuery } from "@tanstack/react-query";
import { writingSubmissionService } from "@/services/writing-submission-service";
import { ArticleSubmissionParams } from "@/types/article";
import { useAuthStore } from "@/store/use-auth-store";

export function useWritingSubmissions(
  params?: ArticleSubmissionParams,
  enabled = true
) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: ["writing-submissions", params],
    queryFn: () => writingSubmissionService.getSubmissions(params),
    enabled: enabled && !isAuthLoading && isAuthenticated,
    staleTime: 1000 * 30, // 30 giây
  });
}

export function useWritingSubmissionDetail(submissionId: string | null) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: ["writing-submission-detail", submissionId],
    queryFn: () =>
      submissionId
        ? writingSubmissionService.getSubmissionDetail(submissionId)
        : null,
    enabled: Boolean(submissionId) && !isAuthLoading && isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 phút
  });
}
