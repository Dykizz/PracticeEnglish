import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  EmailPracticeSubmissionDetail,
  EmailPracticeSubmissionParams,
  EmailPracticeSubmissionSummary,
  EssaySubmissionDetail,
  EssaySubmissionParams,
  EssaySubmissionSummary,
  WritingSubmissionDetail,
  WritingSubmissionParams,
  WritingSubmissionSummary,
  WritingType,
} from "@/types/practice";

export const writingSubmissionService = {
  // Essay submissions
  async getEssaySubmissions(
    params?: EssaySubmissionParams,
  ): Promise<PagedResult<WritingSubmissionSummary>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<EssaySubmissionSummary>>
    >("/essays/submissions", {
      params,
    });
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải lịch sử bài viết luận.",
      );
    }
    const data = response.data.data;
    return {
      ...data,
      items: data.items.map((item) => ({
        ...item,
        targetId: item.essayId,
        targetTitle: item.essayTitle,
        type: "essay" as const,
      })),
    };
  },

  async getEssaySubmissionDetail(id: string): Promise<WritingSubmissionDetail> {
    const response = await apiClient.get<ApiResponse<EssaySubmissionDetail>>(
      `/essays/submissions/${id}`,
    );
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết bài nộp viết luận.",
      );
    }
    const data = response.data.data;
    return {
      ...data,
      targetId: data.essayId,
      targetTitle: data.essayTitle,
      type: "essay",
    };
  },

  // Email submissions
  async getEmailSubmissions(
    params?: EmailPracticeSubmissionParams,
  ): Promise<PagedResult<WritingSubmissionSummary>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<EmailPracticeSubmissionSummary>>
    >("/email-practices/submissions", {
      params,
    });
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải lịch sử bài viết email.",
      );
    }
    const data = response.data.data;
    return {
      ...data,
      items: data.items.map((item) => ({
        ...item,
        targetId: item.emailPracticeId,
        targetTitle: item.emailTitle,
        type: "email" as const,
      })),
    };
  },

  async getEmailSubmissionDetail(id: string): Promise<WritingSubmissionDetail> {
    const response = await apiClient.get<
      ApiResponse<EmailPracticeSubmissionDetail>
    >(`/email-practices/submissions/${id}`);
    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết bài nộp email.",
      );
    }
    const data = response.data.data;
    return {
      ...data,
      targetId: data.emailPracticeId,
      targetTitle: data.emailTitle,
      type: "email",
    };
  },

  // General adapter method
  async getSubmissions(
    params?: WritingSubmissionParams,
  ): Promise<PagedResult<WritingSubmissionSummary>> {
    if (params?.type === "email") {
      return this.getEmailSubmissions({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        emailPracticeId: params.targetId,
      });
    }

    // Default to Essay
    return this.getEssaySubmissions({
      pageNumber: params?.pageNumber,
      pageSize: params?.pageSize,
      essayId: params?.targetId,
    });
  },

  async getSubmissionDetail(
    id: string,
    type: WritingType = "essay",
  ): Promise<WritingSubmissionDetail> {
    if (type === "email") {
      return this.getEmailSubmissionDetail(id);
    }
    return this.getEssaySubmissionDetail(id);
  },
};
