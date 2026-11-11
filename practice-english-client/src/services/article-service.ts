import { apiClient } from "@/lib/api-client";
import { isGuid } from "@/lib/text-cleaning";
import { ApiResponse, PagedResult } from "@/types/api";
import { AudioJobStatusDto } from "@/types/audio-job";
import {
  ArticleDetailDto,
  ArticleQueryParams,
  ArticleSummaryDto,
  ArticleStatsDto,
  CreateArticlePayload,
  UpdateArticlePayload,
  GenerateArticleAiPayload,
  GeneratedArticleResultDto,
} from "@/types/article";
import {
  EvaluateSentenceRequestDto,
  EvaluateWritingRequestDto,
  SentenceEvaluationResult,
  WritingEvaluationResult,
} from "@/types/practice";

export const articleService = {
  async getArticles(params?: ArticleQueryParams): Promise<PagedResult<ArticleSummaryDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ArticleSummaryDto>>>(
      "/articles",
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải danh sách bài học.");
    }
    return response.data.data;
  },

  async getArticle(idOrSlug: string): Promise<ArticleDetailDto> {
    const endpoint = isGuid(idOrSlug) ? `/articles/${idOrSlug}` : `/articles/by-slug/${idOrSlug}`;
    const response = await apiClient.get<ApiResponse<ArticleDetailDto>>(endpoint);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải chi tiết bài học.");
    }
    return response.data.data;
  },

  async createArticle(payload: CreateArticlePayload): Promise<ArticleDetailDto> {
    const response = await apiClient.post<ApiResponse<ArticleDetailDto>>("/articles", payload);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tạo bài học.");
    }
    return response.data.data;
  },

  async updateArticle(id: string, payload: UpdateArticlePayload): Promise<ArticleDetailDto> {
    const response = await apiClient.put<ApiResponse<ArticleDetailDto>>(`/articles/${id}`, payload);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể cập nhật bài học.");
    }
    return response.data.data;
  },

  async deleteArticle(id: string): Promise<void> {
    await apiClient.delete<ApiResponse>(`/articles/${id}`);
  },

  async generateArticleAi(
    payload: GenerateArticleAiPayload,
    signal?: AbortSignal
  ): Promise<GeneratedArticleResultDto> {
    const response = await apiClient.post<ApiResponse<GeneratedArticleResultDto>>(
      "/articles/generate-ai",
      payload,
      { signal }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tạo nội dung bài học bằng AI.");
    }
    return response.data.data;
  },

  async evaluateSentence(
    articleId: string,
    payload: EvaluateSentenceRequestDto
  ): Promise<SentenceEvaluationResult> {
    const response = await apiClient.post<ApiResponse<SentenceEvaluationResult>>(
      `/articles/${articleId}/evaluate`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể đánh giá câu.");
    }
    return response.data.data;
  },

  async evaluateFullWriting(
    articleId: string,
    payload: EvaluateWritingRequestDto
  ): Promise<WritingEvaluationResult> {
    const response = await apiClient.post<ApiResponse<WritingEvaluationResult>>(
      `/articles/${articleId}/evaluate-full`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể đánh giá bài viết.");
    }
    return response.data.data;
  },

  async updateSentenceProgress(
    articleId: string,
    orderIndex: number
  ): Promise<boolean> {
    const response = await apiClient.post<ApiResponse<boolean>>(
      `/articles/${articleId}/progress/${orderIndex}`
    );
    if (!response.data.success || response.data.data === undefined || response.data.data === null) {
      throw new Error(response.data.message || "Không thể cập nhật tiến độ bài học.");
    }
    return response.data.data;
  },

  async getStats(): Promise<ArticleStatsDto> {
    const response = await apiClient.get<ApiResponse<ArticleStatsDto>>("/articles/stats");
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải thống kê bài học.");
    }
    return response.data.data;
  },

  async togglePublish(id: string): Promise<boolean> {
    const response = await apiClient.patch<ApiResponse<boolean>>(`/articles/${id}/toggle-publish`);
    if (!response.data.success || response.data.data === undefined || response.data.data === null) {
      throw new Error(response.data.message || "Không thể thay đổi trạng thái xuất bản.");
    }
    return response.data.data;
  },

  async startAudioGenerationJob(articleId: string): Promise<AudioJobStatusDto> {
    const response = await apiClient.post<ApiResponse<AudioJobStatusDto>>(
      `/articles/${articleId}/generate-audio-job`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể khởi tạo tiến trình sinh âm thanh.");
    }
    return response.data.data;
  },
};

