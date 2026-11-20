"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { speakingPracticeService } from "@/services/speaking-practice-service";
import { invalidateMyCreditWallet } from "@/hooks/useCredits";
import {
  CreateSpeakingPracticePayload,
  UpdateSpeakingPracticePayload,
  GenerateSpeakingPracticeSuggestionPayload,
  EvaluateSpeakingStepsPayload,
  EvaluateSpeakingSpeechPayload,
  SpeakingModelSentence,
  SpeakingSetParams,
} from "@/types/speaking-practice";

export const SPEAKING_PRACTICE_QUERY_KEY = ["speaking-practice"] as const;

export function useSpeakingPracticeSets(params?: SpeakingSetParams) {
  return useQuery({
    queryKey: [...SPEAKING_PRACTICE_QUERY_KEY, params],
    queryFn: () => speakingPracticeService.getSpeakingSets(params),
  });
}

export function useSpeakingPracticeDetail(id?: string) {
  return useQuery({
    queryKey: [...SPEAKING_PRACTICE_QUERY_KEY, "detail", id],
    queryFn: () => speakingPracticeService.getSpeakingSetDetail(id!),
    enabled: !!id,
  });
}

export function useCreateSpeakingPracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSpeakingPracticePayload) =>
      speakingPracticeService.createSpeakingSet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SPEAKING_PRACTICE_QUERY_KEY });
      toast.success("Tạo bài luyện nói mới thành công!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi tạo bài luyện nói.");
    },
  });
}

export function useUpdateSpeakingPracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSpeakingPracticePayload;
    }) => speakingPracticeService.updateSpeakingSet(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SPEAKING_PRACTICE_QUERY_KEY });
      toast.success("Cập nhật bài luyện nói thành công!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi cập nhật bài luyện nói.");
    },
  });
}

export function useDeleteSpeakingPracticeSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => speakingPracticeService.deleteSpeakingSet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SPEAKING_PRACTICE_QUERY_KEY });
      toast.success("Đã xóa bài luyện nói.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xóa bài luyện nói.");
    },
  });
}

export function useGenerateSpeakingSuggestion() {
  return useMutation({
    mutationFn: (payload: GenerateSpeakingPracticeSuggestionPayload) =>
      speakingPracticeService.generateSuggestion(payload),
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi yêu cầu AI gợi ý.");
    },
  });
}

export function useEvaluateSpeakingSteps() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EvaluateSpeakingStepsPayload) =>
      speakingPracticeService.evaluateSteps(payload),
    onSuccess: () => {
      invalidateMyCreditWallet(queryClient);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi yêu cầu AI chấm điểm 5 bước.");
    },
  });
}

export function useEvaluateSpeakingSpeech() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EvaluateSpeakingSpeechPayload) =>
      speakingPracticeService.evaluateSpeech(payload),
    onSuccess: () => {
      invalidateMyCreditWallet(queryClient);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi AI chấm điểm bài nói.");
    },
  });
}

export function useTranscribeSpeakingAudio() {
  return useMutation({
    mutationFn: (audioFile: Blob | File) =>
      speakingPracticeService.transcribeAudio(audioFile),
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi nhận diện bài nói từ máy chủ.");
    },
  });
}

export function useSynthesizeSpeakingSentence() {
  return useMutation({
    mutationFn: async ({
      text,
      index,
    }: {
      text: string;
      type: string;
      index: number;
    }) => {
      const audioUrl = await speakingPracticeService.synthesizeSentenceAudio(
        text
      );
      return { index, audioUrl };
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể sinh audio cho câu này.");
    },
  });
}

export function useBulkSynthesizeSpeakingSentences() {
  return useMutation({
    mutationFn: (sections: SpeakingModelSentence[]) =>
      speakingPracticeService.bulkSynthesizeSentencesAudio(sections),
    onError: (err: Error) => {
      toast.error(err.message || "Có lỗi xảy ra khi sinh audio hàng loạt.");
    },
  });
}

export function useSynthesizeFullAudio() {
  return useMutation({
    mutationFn: (text: string) =>
      speakingPracticeService.synthesizeSentenceAudio(text),
    onError: (err: Error) => {
      toast.error(err.message || "Không thể sinh audio bài đọc tổng.");
    },
  });
}


