"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { picturePracticeService } from "@/services/picture-practice-service";
import { invalidateMyCreditWallet } from "@/hooks/useCredits";
import {
  CreatePicturePracticeSetPayload,
  EvaluatePictureSentenceRequest,
  PictureSetParams,
  SubmitPicturePracticeSetPayload,
  UpdatePicturePracticeSetPayload,
} from "@/types/picture-practice";

export const PICTURE_PRACTICE_QUERY_KEY = ["picture-practice"] as const;

export function usePicturePracticeSets(params: PictureSetParams) {
  return useQuery({
    queryKey: [...PICTURE_PRACTICE_QUERY_KEY, params],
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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      setId,
      payload,
    }: {
      setId: string;
      payload: EvaluatePictureSentenceRequest;
    }) => picturePracticeService.evaluateSentence(setId, payload),
    onSuccess: () => {
      invalidateMyCreditWallet(queryClient);
    },
    onError: (err: Error) => {
      toast.error(
        err.message ||
          "Không thể kết nối đến máy chủ chấm bài. Vui lòng thử lại sau.",
      );
    },
  });
}

export function useCreatePicturePracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePicturePracticeSetPayload) =>
      picturePracticeService.createPracticeSet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PICTURE_PRACTICE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success("Tạo bộ đề miêu tả tranh mới thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Tạo bộ đề miêu tả tranh thất bại.");
    },
  });
}

export function useUpdatePicturePracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePicturePracticeSetPayload;
    }) => picturePracticeService.updatePracticeSet(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: PICTURE_PRACTICE_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...PICTURE_PRACTICE_QUERY_KEY, "detail", id],
      });
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success("Cập nhật bộ đề miêu tả tranh thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Cập nhật bộ đề miêu tả tranh thất bại.");
    },
  });
}

export function useDeletePicturePracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => picturePracticeService.deletePracticeSet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PICTURE_PRACTICE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success("Xóa bộ đề miêu tả tranh thành công.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Xóa bộ đề miêu tả tranh thất bại.");
    },
  });
}

export function useSubmitPicturePracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      setId,
      payload,
    }: {
      setId: string;
      payload: SubmitPicturePracticeSetPayload;
    }) => picturePracticeService.submitPracticeSet(setId, payload),
    onSuccess: (_, { setId }) => {
      queryClient.invalidateQueries({ queryKey: PICTURE_PRACTICE_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...PICTURE_PRACTICE_QUERY_KEY, "detail", setId],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Lưu bài luyện tập tranh thất bại.");
    },
  });
}

export function useGeneratePictureSentence() {
  return useMutation({
    mutationFn: (payload: {
      imageUrl: string;
      firstWord?: string;
      secondWord?: string;
    }) => picturePracticeService.generateSentence(payload),
    onError: (err: Error) => {
      toast.error(
        err.message || "AI không thể phân tích hình ảnh. Vui lòng thử lại.",
      );
    },
  });
}

