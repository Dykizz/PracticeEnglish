import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  CreatePicturePracticeSetPayload,
  EvaluatePictureSentenceRequest,
  PicturePracticeSetDetailDto,
  PicturePracticeSetSummaryDto,
  PictureSentenceEvaluationResult,
  PictureSetParams,
  SubmitPicturePracticeSetPayload,
  UpdatePicturePracticeSetPayload,
  GeneratePictureSentencePayload,
  GeneratedPictureSentenceResult,
} from "@/types/picture-practice";

export const picturePracticeService = {
  async getPracticeSets(
    params?: PictureSetParams,
  ): Promise<PagedResult<PicturePracticeSetSummaryDto>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<PicturePracticeSetSummaryDto>>
    >("/picture-practice-sets", {
      params,
    });

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải danh sách bộ đề luyện viết tranh.",
      );
    }

    return response.data.data;
  },

  async getPracticeSetDetail(id: string): Promise<PicturePracticeSetDetailDto> {
    const response = await apiClient.get<
      ApiResponse<PicturePracticeSetDetailDto>
    >(`/picture-practice-sets/${id}`);

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết bộ đề luyện tập.",
      );
    }

    return response.data.data;
  },

  async evaluateSentence(
    setId: string,
    payload: EvaluatePictureSentenceRequest,
  ): Promise<PictureSentenceEvaluationResult> {
    const response = await apiClient.post<
      ApiResponse<PictureSentenceEvaluationResult>
    >(`/picture-practice-sets/${setId}/evaluate`, payload);

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể chấm điểm câu trả lời.",
      );
    }

    return response.data.data;
  },

  async createPracticeSet(
    payload: CreatePicturePracticeSetPayload,
  ): Promise<PicturePracticeSetDetailDto> {
    const response = await apiClient.post<
      ApiResponse<PicturePracticeSetDetailDto>
    >("/picture-practice-sets", payload);

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tạo bộ đề luyện tập tranh.",
      );
    }

    return response.data.data;
  },

  async updatePracticeSet(
    id: string,
    payload: UpdatePicturePracticeSetPayload,
  ): Promise<PicturePracticeSetDetailDto> {
    const response = await apiClient.put<
      ApiResponse<PicturePracticeSetDetailDto>
    >(`/picture-practice-sets/${id}`, payload);

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể cập nhật bộ đề luyện tập tranh.",
      );
    }

    return response.data.data;
  },

  async deletePracticeSet(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/picture-practice-sets/${id}`,
    );

    if (!response.data.success && response.status >= 400) {
      throw new Error(
        response.data.message || "Không thể xóa bộ đề luyện tập tranh.",
      );
    }
  },

  async submitPracticeSet(
    setId: string,
    payload: SubmitPicturePracticeSetPayload,
  ): Promise<void> {
    const response = await apiClient.post<ApiResponse<unknown>>(
      `/picture-practice-sets/${setId}/submit`,
      payload,
    );

    if (!response.data.success && response.status >= 400) {
      throw new Error(
        response.data.message || "Không thể nộp bài luyện tập tranh.",
      );
    }
  },

  async generateSentence(
    payload: GeneratePictureSentencePayload,
  ): Promise<GeneratedPictureSentenceResult> {
    const response = await apiClient.post<
      ApiResponse<GeneratedPictureSentenceResult>
    >("/picture-practice-sets/generate-sentence", payload);

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể tạo nội dung câu hỏi từ hình ảnh.",
      );
    }

    return response.data.data;
  },
};
