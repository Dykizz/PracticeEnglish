import { API_BASE_URL, apiClient, getAccessToken } from "@/lib/api-client";
import { CRYPTO_SESSION_HEADER, getCurrentCryptoSessionId } from "@/lib/payload-crypto";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  SaveToeicDictationSentenceRequest,
  SaveToeicSessionRequest,
  SubmitToeicExamRequest,
  SubmitWrongAnswerAttemptRequest,
  ToeicAnalyticsDateFilterParams,
  ToeicCatalogDto,
  ToeicDictationProgressDto,
  ToeicExamAnalyticsDto,
  ToeicExamDetailDto,
  ToeicExamMode,
  ToeicExamQueryParams,
  ToeicOverviewAnalyticsDto,
  ToeicPartNumber,
  ToeicQuestionAnalyticsDto,
  ToeicQuestionsQueryParams,
  ToeicRecentSubmissionDto,
  ToeicReviewDto,
  ToeicSubmissionsQueryParams,
  ToeicSessionStateDto,
  ToeicSubmissionSummaryDto,
  ToeicWrongAnswerAttemptResultDto,
  ToeicWrongAnswerDrillDto,
  ToeicWrongAnswerDrillQueryParams,
  ToeicWrongAnswerQueryParams,
  ToeicWrongAnswerSummaryDto,
  ToeicWrongQuestionItemDto,
  UpsertToeicExamRequest,
} from "@/types/toeic-dto";

const TOEIC_LR_BASE = "/toeic/lr";

export const toeicService = {
  async getCatalog(params?: ToeicExamQueryParams): Promise<PagedResult<ToeicCatalogDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ToeicCatalogDto>>>(
      TOEIC_LR_BASE,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải danh sách đề thi TOEIC.");
    }
    return response.data.data;
  },

  async getExam(
    idOrSlug: string,
    options?: {
      mode?: ToeicExamMode;
      parts?: ToeicPartNumber[];
      includeSolutions?: boolean;
    }
  ): Promise<ToeicExamDetailDto> {
    const response = await apiClient.get<ApiResponse<ToeicExamDetailDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}`,
      {
        params: {
          mode: options?.mode ?? ToeicExamMode.Full,
          parts: options?.parts?.join(","),
          includeSolutions: options?.includeSolutions ?? false,
        },
      }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải nội dung đề thi TOEIC.");
    }
    return response.data.data;
  },

  async getSession(
    idOrSlug: string,
    mode: ToeicExamMode = ToeicExamMode.Full
  ): Promise<ToeicSessionStateDto | null> {
    const response = await apiClient.get<ApiResponse<ToeicSessionStateDto | null>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/session`,
      { params: { mode } }
    );
    return response.data.data ?? null;
  },

  async saveSession(
    idOrSlug: string,
    payload: SaveToeicSessionRequest
  ): Promise<ToeicSessionStateDto> {
    const response = await apiClient.put<ApiResponse<ToeicSessionStateDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/session`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể lưu tiến trình làm bài.");
    }
    return response.data.data;
  },

  saveSessionKeepalive(
    idOrSlug: string,
    payload: SaveToeicSessionRequest
  ): void {
    const token = getAccessToken();
    const cryptoSessionId = getCurrentCryptoSessionId();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (cryptoSessionId) {
      headers[CRYPTO_SESSION_HEADER] = cryptoSessionId;
    }

    // Dùng fetch keepalive để request không bị hủy khi người dùng đóng tab đột ngột
    fetch(`${API_BASE_URL}${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/session`, {
      method: "PUT",
      keepalive: true,
      credentials: "include",
      headers,
      body: JSON.stringify(payload),
    }).catch(() => {
      // Bỏ qua lỗi lưu ngầm lúc đóng trang
    });
  },

  async clearSession(
    idOrSlug: string,
    mode: ToeicExamMode = ToeicExamMode.Full
  ): Promise<void> {
    await apiClient.delete<ApiResponse>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/session`,
      { params: { mode } }
    );
  },

  async getDictationProgress(
    idOrSlug: string
  ): Promise<ToeicDictationProgressDto | null> {
    const response = await apiClient.get<ApiResponse<ToeicDictationProgressDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/dictation/progress`
    );
    return response.data.data ?? null;
  },

  async saveDictationSentenceProgress(
    idOrSlug: string,
    payload: SaveToeicDictationSentenceRequest
  ): Promise<ToeicDictationProgressDto> {
    const response = await apiClient.put<ApiResponse<ToeicDictationProgressDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/dictation/progress`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể lưu tiến trình nghe chép.");
    }
    return response.data.data;
  },

  async clearDictationProgress(idOrSlug: string): Promise<void> {
    await apiClient.delete<ApiResponse>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/dictation/progress`
    );
  },

  async submitExam(
    idOrSlug: string,
    payload: SubmitToeicExamRequest
  ): Promise<ToeicReviewDto> {
    const response = await apiClient.post<ApiResponse<ToeicReviewDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/submit`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể nộp bài thi TOEIC.");
    }
    return response.data.data;
  },

  async getExamAnalytics(idOrSlug: string): Promise<ToeicExamAnalyticsDto> {
    const response = await apiClient.get<ApiResponse<ToeicExamAnalyticsDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/analytics`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải thống kê bài thi TOEIC.");
    }
    return response.data.data;
  },

  async getSubmissionHistory(params?: {
    examId?: string;
    pageNumber?: number;
    pageSize?: number;
    fromDate?: string;
    toDate?: string;
  }): Promise<PagedResult<ToeicSubmissionSummaryDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ToeicSubmissionSummaryDto>>>(
      `${TOEIC_LR_BASE}/submissions`,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải lịch sử làm bài TOEIC.");
    }
    return response.data.data;
  },

  async getSubmissionReview(submissionId: string): Promise<ToeicReviewDto> {
    const response = await apiClient.get<ApiResponse<ToeicReviewDto>>(
      `${TOEIC_LR_BASE}/submissions/${encodeURIComponent(submissionId)}`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải chi tiết bài làm TOEIC.");
    }
    return response.data.data;
  },

  async createExam(payload: UpsertToeicExamRequest): Promise<ToeicExamDetailDto> {
    const response = await apiClient.post<ApiResponse<ToeicExamDetailDto>>(
      TOEIC_LR_BASE,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tạo đề thi TOEIC.");
    }
    return response.data.data;
  },

  async updateExam(id: string, payload: UpsertToeicExamRequest): Promise<ToeicExamDetailDto> {
    const response = await apiClient.put<ApiResponse<ToeicExamDetailDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(id)}`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể cập nhật đề thi TOEIC.");
    }
    return response.data.data;
  },

  async deleteExam(id: string): Promise<void> {
    await apiClient.delete<ApiResponse>(`${TOEIC_LR_BASE}/${encodeURIComponent(id)}`);
  },

  async getExamOverviewAnalytics(
    idOrSlug: string,
    params?: ToeicAnalyticsDateFilterParams
  ): Promise<ToeicOverviewAnalyticsDto> {
    const response = await apiClient.get<ApiResponse<ToeicOverviewAnalyticsDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/analytics/overview`,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải thống kê tổng quan đề thi.");
    }
    return response.data.data;
  },

  async getExamQuestionAnalytics(
    idOrSlug: string,
    params?: ToeicQuestionsQueryParams
  ): Promise<ToeicQuestionAnalyticsDto> {
    const response = await apiClient.get<ApiResponse<ToeicQuestionAnalyticsDto>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/analytics/questions`,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải phân tích 200 câu hỏi.");
    }
    return response.data.data;
  },

  async getExamRecentSubmissions(
    idOrSlug: string,
    params?: ToeicSubmissionsQueryParams
  ): Promise<PagedResult<ToeicRecentSubmissionDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ToeicRecentSubmissionDto>>>(
      `${TOEIC_LR_BASE}/${encodeURIComponent(idOrSlug)}/analytics/submissions`,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải danh sách lượt nộp bài.");
    }
    return response.data.data;
  },

  async getWrongAnswerSummary(): Promise<ToeicWrongAnswerSummaryDto> {
    const response = await apiClient.get<ApiResponse<ToeicWrongAnswerSummaryDto>>(
      `${TOEIC_LR_BASE}/wrong-answers/summary`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải thống kê sổ tay câu sai.");
    }
    return response.data.data;
  },

  async getWrongAnswers(
    params?: ToeicWrongAnswerQueryParams
  ): Promise<PagedResult<ToeicWrongQuestionItemDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ToeicWrongQuestionItemDto>>>(
      `${TOEIC_LR_BASE}/wrong-answers`,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải danh sách câu sai.");
    }
    return response.data.data;
  },

  async getWrongAnswerDrill(
    params?: ToeicWrongAnswerDrillQueryParams
  ): Promise<ToeicWrongAnswerDrillDto> {
    const response = await apiClient.get<ApiResponse<ToeicWrongAnswerDrillDto>>(
      `${TOEIC_LR_BASE}/wrong-answers/drill`,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải bài luyện tập câu sai.");
    }
    return response.data.data;
  },

  async submitWrongAnswerAttempt(
    payload: SubmitWrongAnswerAttemptRequest
  ): Promise<ToeicWrongAnswerAttemptResultDto> {
    const response = await apiClient.post<ApiResponse<ToeicWrongAnswerAttemptResultDto>>(
      `${TOEIC_LR_BASE}/wrong-answers/attempt`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể chấm câu trả lời ôn tập.");
    }
    return response.data.data;
  },

  async deleteWrongQuestion(questionId: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<unknown>>(
      `${TOEIC_LR_BASE}/wrong-answers/${encodeURIComponent(questionId)}`
    );
    if (!response.data.success) {
      throw new Error(response.data.message || "Không thể xóa câu hỏi khỏi sổ tay.");
    }
  },
};

