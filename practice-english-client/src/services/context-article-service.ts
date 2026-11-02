import { apiClient } from "@/lib/api-client";
import { isGuid } from "@/lib/text-cleaning";
import { ApiResponse, PagedResult } from "@/types/api";
import { uploadBlobAudioToR2 } from "@/lib/audio-batch-synthesizer";
import {
  ContextArticleDetailDto,
  ContextArticleParams,
  ContextArticleStatsDto,
  ContextArticleSummaryDto,
  CreateContextArticlePayload,
  UpdateContextArticlePayload,
} from "@/types/context-article";

export const contextArticleService = {
  async getArticles(params?: ContextArticleParams): Promise<PagedResult<ContextArticleSummaryDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ContextArticleSummaryDto>>>(
      "/context-articles",
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải danh sách bài đọc.");
    }
    return response.data.data;
  },

  async getArticleById(id: string): Promise<ContextArticleDetailDto> {
    const response = await apiClient.get<ApiResponse<ContextArticleDetailDto>>(
      `/context-articles/${id}`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải chi tiết bài đọc.");
    }
    return response.data.data;
  },

  async getArticleBySlug(slug: string): Promise<ContextArticleDetailDto> {
    const response = await apiClient.get<ApiResponse<ContextArticleDetailDto>>(
      `/context-articles/by-slug/${slug}`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải chi tiết bài đọc.");
    }
    return response.data.data;
  },

  async getArticle(idOrSlug: string): Promise<ContextArticleDetailDto> {
    return isGuid(idOrSlug) ? this.getArticleById(idOrSlug) : this.getArticleBySlug(idOrSlug);
  },

  async createArticle(payload: CreateContextArticlePayload): Promise<ContextArticleDetailDto> {
    const response = await apiClient.post<ApiResponse<ContextArticleDetailDto>>(
      "/context-articles",
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tạo bài đọc.");
    }
    return response.data.data;
  },

  async updateArticle(id: string, payload: UpdateContextArticlePayload): Promise<ContextArticleDetailDto> {
    const response = await apiClient.put<ApiResponse<ContextArticleDetailDto>>(
      `/context-articles/${id}`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể cập nhật bài đọc.");
    }
    return response.data.data;
  },

  async togglePublish(id: string): Promise<boolean> {
    const response = await apiClient.patch<ApiResponse<boolean>>(
      `/context-articles/${id}/toggle-publish`
    );
    return response.data.data ?? false;
  },

  async deleteArticle(id: string): Promise<void> {
    await apiClient.delete<ApiResponse>(`/context-articles/${id}`);
  },

  async getStats(): Promise<ContextArticleStatsDto> {
    const response = await apiClient.get<ApiResponse<ContextArticleStatsDto>>(
      "/context-articles/stats"
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải thống kê bài đọc.");
    }
    return response.data.data;
  },

  async uploadBlobAudioToR2(blobUrl: string, namePrefix: string): Promise<string> {
    return await uploadBlobAudioToR2(blobUrl, namePrefix, "context-articles/audio");
  },
};

