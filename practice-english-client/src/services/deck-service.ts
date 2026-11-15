import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import { AudioJobStatusDto } from "@/types/audio-job";
import {
  DeckSummaryDto,
  DeckDetailDto,
  DeckWordDto,
  StudyCardDto,
  QuizDistractorItemDto,
  UserVocabProgressDto,
  StudyStreakDto,
  DeckParams,
  CreateDeckDto,
  UpdateDeckDto,
  AddWordsToDeckDto,
  AddWordsByIdsDto,
  RecordStudyRatingDto,
  ReorderDeckWordsDto,
  CreateVocabularyDto,
  SrsState,
  StudyQueueFilter,
} from "@/types/deck";

const BASE_URL = "/decks";

export const deckService = {
  async getDecks(params?: DeckParams): Promise<PagedResult<DeckSummaryDto>> {
    const res = await apiClient.get<ApiResponse<PagedResult<DeckSummaryDto>>>(BASE_URL, {
      params,
    });
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tải danh sách bộ thẻ.");
    }
    return res.data.data;
  },

  async getDeckDetail(id: string): Promise<DeckDetailDto> {
    const res = await apiClient.get<ApiResponse<DeckDetailDto>>(`${BASE_URL}/${id}`);
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tải thông tin bộ thẻ.");
    }
    return res.data.data;
  },

  async createDeck(payload: CreateDeckDto): Promise<DeckSummaryDto> {
    const res = await apiClient.post<ApiResponse<DeckSummaryDto>>(BASE_URL, payload);
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tạo bộ thẻ mới.");
    }
    return res.data.data;
  },

  async updateDeck(id: string, payload: UpdateDeckDto): Promise<DeckSummaryDto> {
    const res = await apiClient.put<ApiResponse<DeckSummaryDto>>(`${BASE_URL}/${id}`, payload);
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể cập nhật bộ thẻ.");
    }
    return res.data.data;
  },

  async deleteDeck(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`${BASE_URL}/${id}`);
  },

  async togglePublic(id: string): Promise<ApiResponse<boolean>> {
    const res = await apiClient.patch<ApiResponse<boolean>>(`${BASE_URL}/${id}/toggle-public`);
    return res.data;
  },

  async addWordsToDeck(deckId: string, payload: AddWordsToDeckDto): Promise<DeckWordDto[]> {
    const res = await apiClient.post<ApiResponse<DeckWordDto[]>>(
      `${BASE_URL}/${deckId}/words`,
      payload
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể thêm danh sách từ vựng vào bộ thẻ.");
    }
    return res.data.data;
  },

  async addWordsByIdsToDeck(deckId: string, payload: AddWordsByIdsDto): Promise<DeckWordDto[]> {
    const res = await apiClient.post<ApiResponse<DeckWordDto[]>>(
      `${BASE_URL}/${deckId}/words/from-vocabularies`,
      payload
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể thêm từ vựng vào bộ thẻ.");
    }
    return res.data.data;
  },

  async addSingleWordToDeck(deckId: string, word: CreateVocabularyDto): Promise<DeckWordDto> {
    const res = await apiClient.post<ApiResponse<DeckWordDto>>(
      `${BASE_URL}/${deckId}/words/single`,
      word
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể thêm từ vựng vào bộ thẻ.");
    }
    return res.data.data;
  },

  async removeWordFromDeck(deckId: string, vocabId: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`${BASE_URL}/${deckId}/words/${vocabId}`);
  },

  async reorderDeckWords(deckId: string, payload: ReorderDeckWordsDto): Promise<void> {
    await apiClient.patch<ApiResponse<void>>(`${BASE_URL}/${deckId}/words/reorder`, payload);
  },

  async updateWordState(vocabId: string, state: SrsState): Promise<UserVocabProgressDto> {
    const res = await apiClient.patch<ApiResponse<UserVocabProgressDto>>(
      `${BASE_URL}/vocabularies/${vocabId}/state`,
      { state }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể cập nhật trạng thái từ vựng.");
    }
    return res.data.data;
  },

  async getDailyDueQueue(limit: number = 50): Promise<StudyCardDto[]> {
    const res = await apiClient.get<ApiResponse<StudyCardDto[]>>(
      `${BASE_URL}/study-queue/due`,
      {
        params: { limit },
      }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tải hàng đợi ôn tập hôm nay.");
    }
    return res.data.data;
  },

  async getStudyQueue(
    deckId: string,
    filter: StudyQueueFilter | string = StudyQueueFilter.Standard,
    limit: number = 20
  ): Promise<StudyCardDto[]> {
    const res = await apiClient.get<ApiResponse<StudyCardDto[]>>(
      `${BASE_URL}/${deckId}/study-queue`,
      {
        params: { filter, limit },
      }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tải hàng đợi từ vựng ôn tập.");
    }
    return res.data.data;
  },

  async getDistractorPool(limit: number = 40): Promise<QuizDistractorItemDto[]> {
    const res = await apiClient.get<ApiResponse<QuizDistractorItemDto[]>>(
      `${BASE_URL}/study/distractor-pool`,
      {
        params: { limit },
      }
    );
    return res.data.data ?? [];
  },

  async recordStudyRating(payload: RecordStudyRatingDto): Promise<UserVocabProgressDto> {
    const res = await apiClient.post<ApiResponse<UserVocabProgressDto>>(
      `${BASE_URL}/study/rate`,
      payload
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể ghi nhận đánh giá ôn tập.");
    }
    return res.data.data;
  },

  async getStudyStreakStats(): Promise<StudyStreakDto> {
    const res = await apiClient.get<ApiResponse<StudyStreakDto>>(`${BASE_URL}/streak-stats`);
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tải thống kê chuỗi học tập.");
    }
    return res.data.data;
  },

  async updateDailyGoal(dailyGoal: number): Promise<number> {
    const res = await apiClient.patch<ApiResponse<number>>(`${BASE_URL}/daily-goal`, {
      dailyGoal,
    });
    if (res.data.data === undefined || res.data.data === null) {
      throw new Error(res.data.message || "Không thể cập nhật mục tiêu học mỗi ngày.");
    }
    return res.data.data;
  },

  async startAudioGenerationJob(deckId: string): Promise<AudioJobStatusDto> {
    const res = await apiClient.post<ApiResponse<AudioJobStatusDto>>(
      `${BASE_URL}/${deckId}/generate-audio-job`
    );
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể khởi tạo tiến trình sinh audio.");
    }
    return res.data.data;
  },
};

