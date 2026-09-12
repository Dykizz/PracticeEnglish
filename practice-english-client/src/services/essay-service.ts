import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import { EssayDetailDto, EssayParams, EssaySummaryDto } from "@/types/essay";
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
};
