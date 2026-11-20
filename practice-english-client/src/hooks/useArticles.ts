"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { articleService } from "@/services/article-service";
import { invalidateMyCreditWallet } from "@/hooks/useCredits";
import {
  ArticleQueryParams,
  ArticleDetailDto,
  CreateArticlePayload,
  UpdateArticlePayload,
  GenerateArticleAiPayload,
} from "@/types/article";
import {
  EvaluateSentenceRequestDto,
  EvaluateWritingRequestDto,
} from "@/types/practice";

export const ARTICLES_KEY = ["articles"] as const;

export function useArticles(params?: ArticleQueryParams) {
  return useQuery({
    queryKey: [...ARTICLES_KEY, params],
    queryFn: () => articleService.getArticles(params),
    staleTime: 60 * 1000,
  });
}

export function useArticleDetail(idOrSlug: string, enabled = true) {
  return useQuery({
    queryKey: [...ARTICLES_KEY, "detail", idOrSlug],
    queryFn: () => articleService.getArticle(idOrSlug),
    enabled: Boolean(idOrSlug) && enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateArticlePayload) => articleService.createArticle(payload),
    onSuccess: (data: ArticleDetailDto) => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_KEY });
      toast.success(`Đã tạo bài học "${data.titleEn}" thành công!`);
    },
  });
}

export function useUpdateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateArticlePayload }) =>
      articleService.updateArticle(id, payload),
    onSuccess: (data: ArticleDetailDto) => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_KEY });
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", data.id] });
      if (data.slug) {
        queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", data.slug] });
      }
      toast.success(`Đã cập nhật bài học "${data.titleEn}" thành công!`);
    },
  });
}

export function useDeleteArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => articleService.deleteArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_KEY });
      toast.success("Xóa bài học thành công!");
    },
  });
}

export function useTogglePublishArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => articleService.togglePublish(id),
    onSuccess: (isPublished) => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_KEY });
      toast.success(isPublished ? "Đã công khai bài học." : "Đã chuyển về bản nháp.");
    },
  });
}

export function useArticleStats() {
  return useQuery({
    queryKey: [...ARTICLES_KEY, "stats"],
    queryFn: () => articleService.getStats(),
  });
}

export function useGenerateArticleAi() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      signal,
    }: {
      payload: GenerateArticleAiPayload;
      signal?: AbortSignal;
    }) => articleService.generateArticleAi(payload, signal),
    onSuccess: () => {
      invalidateMyCreditWallet(queryClient);
    },
  });
}

export function useEvaluateSentence(articleId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EvaluateSentenceRequestDto) =>
      articleService.evaluateSentence(articleId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", articleId] });
      invalidateMyCreditWallet(queryClient);
    },
  });
}

export function useEvaluateFullWriting(articleId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EvaluateWritingRequestDto) =>
      articleService.evaluateFullWriting(articleId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", articleId] });
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "submissions"] });
      queryClient.invalidateQueries({ queryKey: ["writing-submissions"] });
      invalidateMyCreditWallet(queryClient);
    },
  });
}

export function useUpdateSentenceProgress(articleId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderIndex: number) =>
      articleService.updateSentenceProgress(articleId, orderIndex),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", articleId] });
    },
  });
}
