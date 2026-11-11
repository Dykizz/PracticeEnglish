"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { synthesizeSingleAudio } from "@/lib/audio-batch-synthesizer";

export function useAudioPreviewState() {
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [previewAudioMap, setPreviewAudioMap] = useState<Record<string, string>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const blobUrls = blobUrlsRef.current;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      blobUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const togglePlayer = useCallback((id: string) => {
    setActivePlayerId((prev) => (prev === id ? null : id));
  }, []);

  const removePreviewUrl = useCallback((id: string) => {
    setPreviewAudioMap((prev) => {
      const oldUrl = prev[id];
      if (!oldUrl) return prev;
      URL.revokeObjectURL(oldUrl);
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const generatePreviewAudio = useCallback(async (id: string, text: string) => {
    setGeneratingId(id);
    try {
      const blobUrl = await synthesizeSingleAudio(text);
      blobUrlsRef.current.push(blobUrl);

      setPreviewAudioMap((prev) => {
        if (prev[id]) {
          URL.revokeObjectURL(prev[id]);
        }
        return { ...prev, [id]: blobUrl };
      });
      setActivePlayerId(id);

      try {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(blobUrl);
        audioRef.current = audio;
        await audio.play();
      } catch {
        // Trình duyệt có thể chặn autoplay nếu chưa tương tác trực tiếp
      }

      return blobUrl;
    } finally {
      setGeneratingId(null);
    }
  }, []);

  return {
    activePlayerId,
    generatingId,
    previewAudioMap,
    togglePlayer,
    removePreviewUrl,
    generatePreviewAudio,
  };
}

