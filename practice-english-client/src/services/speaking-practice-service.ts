import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  SpeakingPracticeDetailDto,
  SpeakingModelSentence,
  SpeakingSetParams,
  CreateSpeakingPracticePayload,
  UpdateSpeakingPracticePayload,
  GenerateSpeakingPracticeSuggestionPayload,
  GeneratedSpeakingPracticeSuggestionDto,
  EvaluateSpeakingStepsPayload,
  EvaluateSpeakingSpeechPayload,
  SpeakingStepsEvaluationResult,
} from "@/types/speaking-practice";

import {
  synthesizeSingleAudio,
  synthesizeAudioBatch,
  uploadBlobAudioToR2,
} from "@/lib/audio-batch-synthesizer";

export const speakingPracticeService = {
  async getSpeakingSets(
    params?: SpeakingSetParams
  ): Promise<PagedResult<SpeakingPracticeDetailDto>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<SpeakingPracticeDetailDto>>
    >("/speaking-practice", {
      params,
    });
    return response.data.data!;
  },

  async getSpeakingSetDetail(id: string): Promise<SpeakingPracticeDetailDto | null> {
    const response = await apiClient.get<{ success: boolean; data: SpeakingPracticeDetailDto }>(
      `/speaking-practice/${id}`
    );
    return response.data?.data ?? null;
  },

  async createSpeakingSet(payload: CreateSpeakingPracticePayload): Promise<SpeakingPracticeDetailDto> {
    const response = await apiClient.post<{ success: boolean; data: SpeakingPracticeDetailDto }>(
      "/speaking-practice",
      payload
    );
    return response.data.data;
  },

  async updateSpeakingSet(
    id: string,
    payload: UpdateSpeakingPracticePayload
  ): Promise<SpeakingPracticeDetailDto> {
    const response = await apiClient.put<{ success: boolean; data: SpeakingPracticeDetailDto }>(
      `/speaking-practice/${id}`,
      payload
    );
    return response.data.data;
  },

  async deleteSpeakingSet(id: string): Promise<boolean> {
    await apiClient.delete(`/speaking-practice/${id}`);
    return true;
  },

  async generateSuggestion(
    payload: GenerateSpeakingPracticeSuggestionPayload
  ): Promise<GeneratedSpeakingPracticeSuggestionDto> {
    const formData = new FormData();
    formData.append("imageFile", payload.imageFile);
    if (payload.contextHint) {
      formData.append("contextHint", payload.contextHint);
    }

    const response = await apiClient.post<{
      success: boolean;
      data: GeneratedSpeakingPracticeSuggestionDto;
      message?: string;
    }>("/speaking-practice/generate-suggestion", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    if (!response.data?.data) {
      throw new Error(response.data?.message || "Không thể nhận dữ liệu gợi ý từ AI.");
    }
    return response.data.data;
  },

  async evaluateSteps(
    payload: EvaluateSpeakingStepsPayload
  ): Promise<SpeakingStepsEvaluationResult> {
    const response = await apiClient.post<{
      success: boolean;
      data: SpeakingStepsEvaluationResult;
      message?: string;
    }>("/speaking-practice/evaluate-steps", payload);

    if (!response.data?.data) {
      throw new Error(response.data?.message || "Không thể nhận dữ liệu chấm điểm từ AI.");
    }
    return response.data.data;
  },

  async transcribeAudio(
    audioFile: Blob | File
  ): Promise<{ text: string; wordCount: number; provider: string }> {
    const formData = new FormData();
    formData.append("audioFile", audioFile, "recording.webm");

    const response = await apiClient.post<{
      success: boolean;
      data: { text: string; wordCount: number; provider: string };
      message?: string;
    }>("/speaking-practice/transcribe", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (!response.data?.data) {
      throw new Error(response.data?.message || "Không thể nhận diện giọng nói từ máy chủ.");
    }
    return response.data.data;
  },

  async evaluateSpeech(
    payload: EvaluateSpeakingSpeechPayload
  ): Promise<SpeakingStepsEvaluationResult> {
    const formData = new FormData();
    formData.append("practiceId", payload.practiceId);
    if (payload.audioFile) {
      formData.append("audioFile", payload.audioFile, "recording.webm");
    }

    const response = await apiClient.post<{
      success: boolean;
      data: SpeakingStepsEvaluationResult;
      message?: string;
    }>("/speaking-practice/evaluate-speech", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (!response.data?.data) {
      throw new Error(response.data?.message || "Không thể nhận kết quả chấm điểm từ máy chủ.");
    }
    return response.data.data;
  },

  async synthesizeSentenceAudio(text: string): Promise<string> {
    return await synthesizeSingleAudio(text);
  },

  async uploadBlobAudioToR2(
    blobUrl: string,
    namePrefix: string
  ): Promise<string> {
    return await uploadBlobAudioToR2(blobUrl, namePrefix, "speaking-practice/audio");
  },

  async bulkSynthesizeSentencesAudio(
    sections: SpeakingModelSentence[]
  ): Promise<{
    sections: { index: number; audioUrl?: string }[];
    fullAudioUrl?: string;
  }> {
    const sectionTexts = sections.map((s) => s.english.trim());
    const fullScript = sectionTexts.filter(Boolean).join(" ");
    const allTexts = fullScript ? [...sectionTexts, fullScript] : sectionTexts;

    const batchRes = await synthesizeAudioBatch(allTexts, { concurrency: 3 });

    const updatedSections = sections.map((sec, idx) => ({
      index: idx,
      audioUrl: batchRes.urls[idx] || sec.audioUrl,
    }));

    const fullAudioUrl = fullScript ? (batchRes.urls[sections.length] || undefined) : undefined;

    return {
      sections: updatedSections,
      fullAudioUrl,
    };
  },
};
