import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  ArticleSubmissionDto,
  ArticleSubmissionParams,
  ArticleSubmissionSummaryDto,
} from "@/types/article";

export const writingSubmissionService = {
  async getSubmissions(
    params?: ArticleSubmissionParams
  ): Promise<PagedResult<ArticleSubmissionSummaryDto>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<ArticleSubmissionSummaryDto>>
    >("/articles/submissions", {
      params,
    });

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải lịch sử nộp bài viết."
      );
    }

    return response.data.data;
  },

  async getSubmissionDetail(id: string): Promise<ArticleSubmissionDto> {
    const response = await apiClient.get<ApiResponse<ArticleSubmissionDto>>(
      `/articles/submissions/${id}`
    );

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết bài nộp viết."
      );
    }

    return response.data.data;
  },
};
