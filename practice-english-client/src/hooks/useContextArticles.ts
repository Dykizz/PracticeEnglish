"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { contextArticleService } from "@/services/context-article-service";
import {
  ContextArticleParams,
  CreateContextArticlePayload,
  UpdateContextArticlePayload,
} from "@/types/context-article";
import { toast } from "sonner";

export const CONTEXT_ARTICLES_KEY = ["context-articles"] as const;

export function useContextArticles(params?: ContextArticleParams) {
  return useQuery({
    queryKey: [...CONTEXT_ARTICLES_KEY, params],
    queryFn: () => contextArticleService.getArticles(params),
    staleTime: 60 * 1000,
  });
}

export function useContextArticleDetail(idOrSlug: string) {
  return useQuery({
    queryKey: [...CONTEXT_ARTICLES_KEY, "detail", idOrSlug],
    queryFn: () => contextArticleService.getArticle(idOrSlug),
    enabled: Boolean(idOrSlug),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateContextArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateContextArticlePayload) =>
      contextArticleService.createArticle(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CONTEXT_ARTICLES_KEY });
      toast.success(`Đã tạo bài đọc "${data.titleEn}" thành công! `);
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(error?.response?.data?.message || error?.message || "Lỗi khi tạo bài đọc.");
    },
  });
}

export function useUpdateContextArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateContextArticlePayload }) =>
      contextArticleService.updateArticle(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CONTEXT_ARTICLES_KEY });
      toast.success(`Đã cập nhật bài đọc "${data.titleEn}" thành công!`);
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(error?.response?.data?.message || error?.message || "Lỗi khi cập nhật bài đọc.");
    },
  });
}

export function useTogglePublishContextArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contextArticleService.togglePublish(id),
    onSuccess: (isPublished) => {
      queryClient.invalidateQueries({ queryKey: CONTEXT_ARTICLES_KEY });
      toast.success(isPublished ? "Đã công khai bài đọc." : "Đã chuyển về bản nháp.");
    },
    onError: () => {
      toast.error("Không thể thay đổi trạng thái xuất bản.");
    },
  });
}

export function useDeleteContextArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contextArticleService.deleteArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTEXT_ARTICLES_KEY });
      toast.success("Xóa bài đọc thành công!");
    },
    onError: () => {
      toast.error("Không thể xóa bài đọc.");
    },
  });
}

export function useContextArticleStats() {
  return useQuery({
    queryKey: [...CONTEXT_ARTICLES_KEY, "stats"],
    queryFn: () => contextArticleService.getStats(),
  });
}

