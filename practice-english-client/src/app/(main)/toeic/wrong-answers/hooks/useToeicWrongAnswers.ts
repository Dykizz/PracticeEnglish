import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toeicService } from "@/services/toeic-service";
import { useAuthStore } from "@/store/use-auth-store";
import {
  SubmitWrongAnswerAttemptRequest,
  ToeicWrongAnswerDrillQueryParams,
  ToeicWrongAnswerQueryParams,
} from "@/types/toeic-dto";

export const wrongAnswerKeys = {
  all: ["toeic-wrong-answers"] as const,
  summary: () => [...wrongAnswerKeys.all, "summary"] as const,
  list: (params: ToeicWrongAnswerQueryParams) =>
    [...wrongAnswerKeys.all, "list", params] as const,
  drill: (params: ToeicWrongAnswerDrillQueryParams) =>
    [...wrongAnswerKeys.all, "drill", params] as const,
};

export function useToeicWrongAnswerSummary() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: wrongAnswerKeys.summary(),
    queryFn: () => toeicService.getWrongAnswerSummary(),
    enabled: !isAuthLoading && isAuthenticated,
  });
}

export function useToeicWrongAnswerList(params: ToeicWrongAnswerQueryParams) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: wrongAnswerKeys.list(params),
    queryFn: () => toeicService.getWrongAnswers(params),
    enabled: !isAuthLoading && isAuthenticated,
  });
}

export function useToeicWrongAnswerDrill(params: ToeicWrongAnswerDrillQueryParams) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: wrongAnswerKeys.drill(params),
    queryFn: () => toeicService.getWrongAnswerDrill(params),
    enabled: !isAuthLoading && isAuthenticated,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useSubmitWrongAnswerAttempt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitWrongAnswerAttemptRequest) =>
      toeicService.submitWrongAnswerAttempt(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wrongAnswerKeys.summary() });
      queryClient.invalidateQueries({ queryKey: [...wrongAnswerKeys.all, "list"] });
    },
  });
}

export function useDeleteWrongQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (questionId: string) => toeicService.deleteWrongQuestion(questionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wrongAnswerKeys.all });
    },
  });
}
