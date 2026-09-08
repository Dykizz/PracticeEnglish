import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  EvaluatePictureSentenceRequest,
  PicturePracticeSetDetailDto,
  PicturePracticeSetSummaryDto,
  PictureSentenceEvaluationResult,
  PictureSetParams,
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
};
