import { apiClient } from "@/lib/api-client";

export interface SynthesizeSpeechRequest {
  text: string;
  speed?: number;
  format?: "opus" | "wav";
}

const audioUrlCache = new Map<string, string>();

export const ttsService = {
  async synthesize(params: SynthesizeSpeechRequest): Promise<Blob> {
    const response = await apiClient.post("/tts/synthesize", params, {
      responseType: "blob",
    });
    return response.data;
  },

  async synthesizeToUrl(params: SynthesizeSpeechRequest): Promise<string> {
    const speed = params.speed ?? 1.0;
    const format = params.format ?? "opus";
    const cacheKey = `${format}:${speed}:${params.text}`;

    const cachedUrl = audioUrlCache.get(cacheKey);
    if (cachedUrl) {
      return cachedUrl;
    }

    const blob = await this.synthesize(params);
    const url = URL.createObjectURL(blob);
    audioUrlCache.set(cacheKey, url);
    return url;
  },

  getCachedUrl(text: string, speed = 1.0, format: "opus" | "wav" = "opus"): string | undefined {
    return audioUrlCache.get(`${format}:${speed}:${text}`);
  },

  clearCache(): void {
    audioUrlCache.forEach((url) => URL.revokeObjectURL(url));
    audioUrlCache.clear();
  },
};


