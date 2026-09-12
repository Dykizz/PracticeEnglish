import {
  useQuery,
  useMutation,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { emailPracticeService } from "@/services/email-practice-service";
import {
  EmailPracticeParams,
  EvaluateEmailSentencePayload,
} from "@/types/email-practice";

export const EMAIL_PRACTICES_QUERY_KEY = ["email-practices"] as const;

export function useEmailPractices(params: EmailPracticeParams) {
  return useQuery({
    queryKey: [
      ...EMAIL_PRACTICES_QUERY_KEY,
      {
        searchTerm: params.searchTerm,
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
      },
    ],
    queryFn: () => emailPracticeService.getEmailPractices(params),
    placeholderData: keepPreviousData,
  });
}

export function useEmailPracticeDetail(id?: string) {
  return useQuery({
    queryKey: [...EMAIL_PRACTICES_QUERY_KEY, "detail", id],
    queryFn: () => emailPracticeService.getEmailPracticeDetail(id!),
    enabled: !!id,
  });
}

export function useEvaluateEmailSentence() {
  return useMutation({
    mutationFn: ({
      emailPracticeId,
      payload,
    }: {
      emailPracticeId: string;
      payload: EvaluateEmailSentencePayload;
    }) => emailPracticeService.evaluateSentence(emailPracticeId, payload),
    onError: (err: Error) => {
      toast.error(
        err.message ||
          "Không thể kết nối đến máy chủ chấm email. Vui lòng thử lại sau."
      );
    },
  });
}

export function useEvaluateFullEmail() {
  return useMutation({
    mutationFn: ({
      emailPracticeId,
      payload,
    }: {
      emailPracticeId: string;
      payload: { userContent: string };
    }) => emailPracticeService.evaluateFullWriting(emailPracticeId, payload),
    onError: (err: Error) => {
      toast.error(
        err.message ||
          "Không thể kết nối đến máy chủ chấm email. Vui lòng thử lại sau."
      );
    },
  });
}
