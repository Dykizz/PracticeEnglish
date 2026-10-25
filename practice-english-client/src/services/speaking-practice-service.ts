import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import { ttsService } from "@/services/tts-service";
import { mediaService } from "@/services/media-service";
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

  async synthesizeSentenceAudio(
    text: string,
  ): Promise<string> {
    const trimmed = text.trim();
    if (!trimmed) return "";

    const blob = await ttsService.synthesize({ text: trimmed });
    return URL.createObjectURL(blob);
  },

  async uploadBlobAudioToR2(
    blobUrl: string,
    namePrefix: string
  ): Promise<string> {
    if (!blobUrl || !blobUrl.startsWith("blob:")) {
      return blobUrl;
    }

    try {
      const response = await fetch(blobUrl);
      const blob = await response.blob();
      const file = new File(
        [blob],
        `${namePrefix}-${Date.now()}.opus`,
        { type: "audio/ogg" }
      );
      const res = await mediaService.uploadMedia(file, "speaking-practice/audio");
      return res.secureUrl;
    } catch (error) {
      console.error(`Lỗi tải audio lên Cloudflare R2 (${namePrefix}):`, error);
      throw new Error(`Tải audio (${namePrefix}) lên Cloudflare R2 thất bại.`);
    }
  },

  async bulkSynthesizeSentencesAudio(
    sections: SpeakingModelSentence[]
  ): Promise<{
    sections: { index: number; audioUrl?: string }[];
    fullAudioUrl?: string;
  }> {
    // 1. Chạy song song sinh audio cho từng câu mẫu
    const sentencesPromise = Promise.all(
      sections.map(async (sec, idx) => {
        if (!sec.english.trim()) {
          return { index: idx, audioUrl: sec.audioUrl };
        }
        try {
          const audioUrl = await speakingPracticeService.synthesizeSentenceAudio(
            sec.english
          );
          return { index: idx, audioUrl };
        } catch (e) {
          console.error(`Lỗi sinh audio bước ${sec.label}:`, e);
          return { index: idx, audioUrl: sec.audioUrl };
        }
      })
    );

    // 2. Chạy song song sinh audio bài đọc tổng hợp (toàn bộ 5 câu nối liền nhau)
    const fullScript = sections
      .map((s) => s.english.trim())
      .filter(Boolean)
      .join(" ");

    const fullAudioPromise = (async () => {
      if (!fullScript) return undefined;
      try {
        return await speakingPracticeService.synthesizeSentenceAudio(
          fullScript
        );
      } catch (e) {
        console.error("Lỗi sinh audio bài đọc tổng:", e);
        return undefined;
      }
    })();

    const [sentencesResult, fullAudioUrl] = await Promise.all([
      sentencesPromise,
      fullAudioPromise,
    ]);

    return {
      sections: sentencesResult,
      fullAudioUrl,
    };
  },
};
