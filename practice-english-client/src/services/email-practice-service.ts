import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  CreateEmailPracticePayload,
  EmailPracticeDetailDto,
  EmailPracticeParams,
  EmailPracticeSummaryDto,
  EvaluateEmailSentencePayload,
  GenerateEmailAiPayload,
  GeneratedEmailResultDto,
  UpdateEmailPracticePayload,
} from "@/types/email-practice";
import {
  EvaluateWritingPayload,
  SentenceEvaluationResult,
  WritingEvaluationResult,
} from "@/types/practice";

export const emailPracticeService = {
  async getEmailPractices(
    params?: EmailPracticeParams
  ): Promise<PagedResult<EmailPracticeSummaryDto>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<EmailPracticeSummaryDto>>
    >("/email-practices", {
      params,
    });
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải danh sách bài luyện email."
      );
    }
    return response.data.data;
  },

  async getEmailPracticeDetail(id: string): Promise<EmailPracticeDetailDto> {
    const response = await apiClient.get<ApiResponse<EmailPracticeDetailDto>>(
      `/email-practices/${id}`
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết bài luyện email."
      );
    }
    return response.data.data;
  },

  async evaluateSentence(
    id: string,
    payload: EvaluateEmailSentencePayload
  ): Promise<SentenceEvaluationResult> {
    const response = await apiClient.post<
      ApiResponse<SentenceEvaluationResult>
    >(`/email-practices/${id}/evaluate`, payload);
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể đánh giá câu viết email."
      );
    }
    return response.data.data;
  },

  async evaluateFullWriting(
    id: string,
    payload: EvaluateWritingPayload
  ): Promise<WritingEvaluationResult> {
    const response = await apiClient.post<
      ApiResponse<WritingEvaluationResult>
    >(`/email-practices/${id}/evaluate-full`, payload);
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể đánh giá toàn bộ bài viết email."
      );
    }
    return response.data.data;
  },

  async createEmailPractice(
    payload: CreateEmailPracticePayload
  ): Promise<EmailPracticeDetailDto> {
    const response = await apiClient.post<ApiResponse<EmailPracticeDetailDto>>(
      "/email-practices",
      payload
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tạo bài luyện email mới."
      );
    }
    return response.data.data;
  },

  async updateEmailPractice(
    id: string,
    payload: UpdateEmailPracticePayload
  ): Promise<EmailPracticeDetailDto> {
    const response = await apiClient.put<ApiResponse<EmailPracticeDetailDto>>(
      `/email-practices/${id}`,
      payload
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể cập nhật bài luyện email."
      );
    }
    return response.data.data;
  },

  async deleteEmailPractice(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/email-practices/${id}`
    );
    if (!response.data.success && response.status >= 400) {
      throw new Error(response.data.message || "Không thể xóa bài luyện email.");
    }
  },

  async generateEmailWithAi(
    payload: GenerateEmailAiPayload
  ): Promise<GeneratedEmailResultDto> {
    const response = await apiClient.post<ApiResponse<GeneratedEmailResultDto>>(
      "/email-practices/ai-generate",
      payload
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể sinh nội dung đề email bằng AI."
      );
    }
    return response.data.data;
  },
};
