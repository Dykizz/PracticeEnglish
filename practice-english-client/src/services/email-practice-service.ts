import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  EmailPracticeDetailDto,
  EmailPracticeParams,
  EmailPracticeSummaryDto,
  EvaluateEmailSentencePayload,
} from "@/types/email-practice";
import { SentenceEvaluationResult } from "@/types/practice";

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
};
