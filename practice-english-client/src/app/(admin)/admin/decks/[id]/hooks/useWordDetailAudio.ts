"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { VocabularyDto } from "@/types/context-article";
import { ttsService } from "@/services/tts-service";
import { speakWord } from "@/lib/speech";
import { toast } from "sonner";

export function useWordDetailAudio(vocabulary: VocabularyDto | null, isOpen: boolean) {
  const [isPlayingExample, setIsPlayingExample] = useState(false);
  const [isLoadingExample, setIsLoadingExample] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isOpen && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayWord = useCallback(() => {
    if (!vocabulary?.word) return;
    speakWord(vocabulary.word);
  }, [vocabulary]);

  const handlePlayExample = useCallback(async () => {
    if (!vocabulary?.example?.trim()) return;

    if (isPlayingExample) {
      audioRef.current?.pause();
      audioRef.current = null;
      setIsPlayingExample(false);
      return;
    }

    audioRef.current?.pause();

    try {
      let url = vocabulary.exampleAudioUrl || vocabulary.audioUrl;
      if (!url) {
        setIsLoadingExample(true);
        url = await ttsService.synthesizeToUrl({ text: vocabulary.example.trim() });
      }

      const audio = new Audio(url);
      audioRef.current = audio;
      setIsPlayingExample(true);

      audio.onpause = () => {
        setIsPlayingExample(false);
      };
      audio.onended = () => {
        setIsPlayingExample(false);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setIsPlayingExample(false);
        audioRef.current = null;
        toast.error("Không thể phát âm thanh câu ví dụ.");
      };

      await audio.play();
    } catch (error) {
      console.error("Lỗi phát audio ví dụ:", error);
      toast.error("Không thể phát âm thanh câu ví dụ.");
      setIsPlayingExample(false);
    } finally {
      setIsLoadingExample(false);
    }
  }, [vocabulary, isPlayingExample]);

  return {
    isPlayingExample,
    isLoadingExample,
    handlePlayWord,
    handlePlayExample,
  };
}
