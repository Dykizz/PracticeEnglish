"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { ttsService, SynthesizeSpeechRequest } from "@/services/tts-service";
import { useAuthStore } from "@/store/use-auth-store";

export const TTS_QUERY_KEY = ["tts"] as const;

export interface UseTtsAudioOptions {
  enabled?: boolean;
}

export function useTtsAudio(
  params: { text?: string; speed?: number },
  options: UseTtsAudioOptions = {}
) {
  const { text, speed = 1.0 } = params;
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: [...TTS_QUERY_KEY, text, speed],
    queryFn: async () => {
      if (!text) {
        throw new Error("Vui lòng cung cấp nội dung văn bản để tạo giọng nói.");
      }
      return await ttsService.synthesizeToUrl({ text, speed });
    },
    enabled: isAuthenticated && !!text && (options.enabled ?? false),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60 * 2,
    retry: 1,
  });
}

export function useSynthesizeSpeech() {
  return useMutation({
    mutationFn: (params: SynthesizeSpeechRequest) => ttsService.synthesizeToUrl(params),
  });
}
