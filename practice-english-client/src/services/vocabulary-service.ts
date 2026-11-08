import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  CreateVocabularyPayload,
  UpdateVocabularyPayload,
  VocabularyDto,
  VocabularyParams,
  VocabularySuggestionDto,
} from "@/types/context-article";

const BASE_URL = "/vocabularies";

export const vocabularyService = {
  async getVocabularies(params?: VocabularyParams): Promise<PagedResult<VocabularyDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<VocabularyDto>>>(
      BASE_URL,
      { params }
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tải danh sách từ vựng.");
    }
    return response.data.data;
  },

  async getSuggestions(keyword: string, limit = 10): Promise<VocabularySuggestionDto[]> {
    const response = await apiClient.get<ApiResponse<VocabularySuggestionDto[]>>(
      `${BASE_URL}/suggestions`,
      { params: { keyword, limit } }
    );
    return response.data.data ?? [];
  },

  async getById(id: string): Promise<VocabularyDto> {
    const response = await apiClient.get<ApiResponse<VocabularyDto>>(
      `${BASE_URL}/${id}`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tìm thấy thông tin từ vựng.");
    }
    return response.data.data;
  },

  async createVocabulary(payload: CreateVocabularyPayload): Promise<VocabularyDto> {
    const response = await apiClient.post<ApiResponse<VocabularyDto>>(
      BASE_URL,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tạo từ vựng.");
    }
    return response.data.data;
  },

  async updateVocabulary(id: string, payload: UpdateVocabularyPayload): Promise<VocabularyDto> {
    const response = await apiClient.put<ApiResponse<VocabularyDto>>(
      `${BASE_URL}/${id}`,
      payload
    );
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể cập nhật từ vựng.");
    }
    return response.data.data;
  },

  async deleteVocabulary(id: string): Promise<void> {
    await apiClient.delete<ApiResponse>(`${BASE_URL}/${id}`);
  },
};
