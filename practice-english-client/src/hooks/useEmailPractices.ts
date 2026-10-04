import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { emailPracticeService } from "@/services/email-practice-service";
import {
  CreateEmailPracticePayload,
  EmailPracticeParams,
  EvaluateEmailSentencePayload,
  GenerateEmailAiPayload,
  UpdateEmailPracticePayload,
} from "@/types/email-practice";

export const EMAIL_PRACTICES_QUERY_KEY = ["email-practices"] as const;

export function useEmailPractices(params: EmailPracticeParams) {
  return useQuery({
    queryKey: [...EMAIL_PRACTICES_QUERY_KEY, params],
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

export function useCreateEmailPractice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEmailPracticePayload) =>
      emailPracticeService.createEmailPractice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMAIL_PRACTICES_QUERY_KEY });
      toast.success("Tạo bài luyện email mới thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Tạo bài luyện email thất bại.");
    },
  });
}

export function useUpdateEmailPractice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEmailPracticePayload;
    }) => emailPracticeService.updateEmailPractice(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: EMAIL_PRACTICES_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...EMAIL_PRACTICES_QUERY_KEY, "detail", id],
      });
      toast.success("Cập nhật bài luyện email thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Cập nhật bài luyện email thất bại.");
    },
  });
}

export function useDeleteEmailPractice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => emailPracticeService.deleteEmailPractice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMAIL_PRACTICES_QUERY_KEY });
      toast.success("Xóa bài luyện viết email thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Xóa bài luyện viết email thất bại.");
    },
  });
}

export function useGenerateEmailAi() {
  return useMutation({
    mutationFn: (payload: GenerateEmailAiPayload) =>
      emailPracticeService.generateEmailWithAi(payload),
    onError: (err: Error) => {
      toast.error(
        err.message || "Không thể sinh đề email bằng AI. Vui lòng thử lại sau."
      );
    },
  });
}
