import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  CreateEssayPayload,
  EssayDetailDto,
  EssayParams,
  EssaySummaryDto,
  GenerateEssayAiPayload,
  GeneratedEssayResultDto,
  UpdateEssayPayload,
} from "@/types/essay";
import {
  EvaluateWritingPayload,
  SentenceEvaluationResult,
  WritingEvaluationResult,
} from "@/types/practice";

export const essayService = {
  async getEssays(params?: EssayParams): Promise<PagedResult<EssaySummaryDto>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<EssaySummaryDto>>
    >("/essays", {
      params,
    });
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải danh sách bài viết.",
      );
    }
    return response.data.data;
  },

  async getEssayDetail(id: string): Promise<EssayDetailDto> {
    const response = await apiClient.get<ApiResponse<EssayDetailDto>>(
      `/essays/${id}`,
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết bài viết.",
      );
    }
    return response.data.data;
  },

  async evaluateSentence(
    id: string,
    payload: { sentenceId: string; userTranslation: string },
  ): Promise<SentenceEvaluationResult> {
    const response = await apiClient.post<
      ApiResponse<SentenceEvaluationResult>
    >(`/essays/${id}/evaluate`, payload);
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể đánh giá câu trả lời.",
      );
    }
    return response.data.data;
  },

  async evaluateFullWriting(
    id: string,
    payload: EvaluateWritingPayload,
  ): Promise<WritingEvaluationResult> {
    const response = await apiClient.post<
      ApiResponse<WritingEvaluationResult>
    >(`/essays/${id}/evaluate-full`, payload);
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể đánh giá toàn bộ bài luận.",
      );
    }
    return response.data.data;
  },

  async createEssay(payload: CreateEssayPayload): Promise<EssayDetailDto> {
    const response = await apiClient.post<ApiResponse<EssayDetailDto>>(
      "/essays",
      payload
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tạo bài viết mới."
      );
    }
    return response.data.data;
  },

  async updateEssay(
    id: string,
    payload: UpdateEssayPayload
  ): Promise<EssayDetailDto> {
    const response = await apiClient.put<ApiResponse<EssayDetailDto>>(
      `/essays/${id}`,
      payload
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể cập nhật bài viết."
      );
    }
    return response.data.data;
  },

  async deleteEssay(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>(`/essays/${id}`);
    if (!response.data.success && response.status >= 400) {
      throw new Error(response.data.message || "Không thể xóa bài viết.");
    }
  },

  async generateEssayWithAi(
    payload: GenerateEssayAiPayload
  ): Promise<GeneratedEssayResultDto> {
    const response = await apiClient.post<ApiResponse<GeneratedEssayResultDto>>(
      "/essays/ai-generate",
      payload
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể sinh nội dung bài luận bằng AI."
      );
    }
    return response.data.data;
  },
};
