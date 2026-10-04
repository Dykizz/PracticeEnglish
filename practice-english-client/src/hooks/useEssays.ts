"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { essayService } from "@/services/essay-service";
import {
  CreateEssayPayload,
  EssayParams,
  GenerateEssayAiPayload,
  UpdateEssayPayload,
} from "@/types/essay";

export const ESSAYS_QUERY_KEY = ["essays"] as const;

export function useEssays(params: EssayParams) {
  return useQuery({
    queryKey: [...ESSAYS_QUERY_KEY, params],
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

export function useCreateEssay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEssayPayload) => essayService.createEssay(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ESSAYS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success("Tạo bài luận mới thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Tạo bài luận thất bại.");
    },
  });
}

export function useUpdateEssay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateEssayPayload }) =>
      essayService.updateEssay(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ESSAYS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...ESSAYS_QUERY_KEY, "detail", id] });
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success("Cập nhật bài luận thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Cập nhật bài luận thất bại.");
    },
  });
}

export function useDeleteEssay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => essayService.deleteEssay(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ESSAYS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success("Xóa bài luận thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Xóa bài luận thất bại.");
    },
  });
}

export function useGenerateEssayAi() {
  return useMutation({
    mutationFn: (payload: GenerateEssayAiPayload) =>
      essayService.generateEssayWithAi(payload),
    onError: (err: Error) => {
      toast.error(err.message || "Không thể sinh bài luận bằng AI. Vui lòng thử lại sau.");
    },
  });
}

