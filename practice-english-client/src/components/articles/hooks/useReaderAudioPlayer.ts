"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { ArticleSentenceDto } from "@/types/article";

interface QueueItem {
  id: string;
  audioUrl: string;
}

export function useReaderAudioPlayer() {
  const [playingSentenceId, setPlayingSentenceId] = useState<string | null>(null);
  const [playingParagraphId, setPlayingParagraphId] = useState<string | null>(null);

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<QueueItem[]>([]);
  const queueIndexRef = useRef<number>(0);

  // Dừng phát âm thanh hiện tại và đặt lại hàng đợi
  const stopAudio = useCallback(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.onended = null;
      activeAudioRef.current.onerror = null;
      activeAudioRef.current = null;
    }
    queueRef.current = [];
    queueIndexRef.current = 0;
    setPlayingSentenceId(null);
    setPlayingParagraphId(null);
  }, []);

  // Tự động giải phóng tài nguyên âm thanh khi component unmount
  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current.onended = null;
        activeAudioRef.current.onerror = null;
        activeAudioRef.current = null;
      }
    };
  }, []);

  // Phát âm thanh từng câu riêng lẻ
  const playSentenceAudio = useCallback(
    (sentenceId: string, audioUrl?: string | null) => {
      // Nhấp lại vào câu đang phát để dừng
      if (playingSentenceId === sentenceId && !playingParagraphId) {
        stopAudio();
        return;
      }

      stopAudio();

      if (!audioUrl) {
        toast.info("Câu này chưa có file audio phát âm.");
        return;
      }

      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      setPlayingSentenceId(sentenceId);
      setPlayingParagraphId(null);

      audio.onended = () => {
        setPlayingSentenceId(null);
        activeAudioRef.current = null;
      };

      audio.onerror = () => {
        setPlayingSentenceId(null);
        activeAudioRef.current = null;
        toast.error("Không thể phát file âm thanh này.");
      };

      audio.play().catch((err) => {
        console.error("Audio playback error:", err);
        setPlayingSentenceId(null);
        activeAudioRef.current = null;
      });
    },
    [playingSentenceId, playingParagraphId, stopAudio]
  );

  // Phát lần lượt các câu trong đoạn văn theo thứ tự
  const playParagraphAudio = useCallback(
    (paragraphId: string, sentences: ArticleSentenceDto[]) => {
      // Nhấp lại vào đoạn đang phát để dừng
      if (playingParagraphId === paragraphId) {
        stopAudio();
        return;
      }

      stopAudio();

      const validQueue: QueueItem[] = (sentences || [])
        .filter((s) => Boolean(s.audioUrl))
        .map((s) => ({ id: s.id, audioUrl: s.audioUrl! }));

      if (validQueue.length === 0) {
        toast.info("Đoạn văn này chưa có file audio phát âm.");
        return;
      }

      queueRef.current = validQueue;
      queueIndexRef.current = 0;
      setPlayingParagraphId(paragraphId);

      const playNext = (index: number) => {
        if (index >= queueRef.current.length) {
          stopAudio();
          return;
        }

        const currentItem = queueRef.current[index];
        setPlayingSentenceId(currentItem.id);

        const audio = new Audio(currentItem.audioUrl);
        activeAudioRef.current = audio;

        audio.onended = () => {
          queueIndexRef.current = index + 1;
          playNext(index + 1);
        };

        audio.onerror = () => {
          console.error("Audio error for item:", currentItem.id);
          queueIndexRef.current = index + 1;
          playNext(index + 1);
        };

        audio.play().catch((err) => {
          console.error("Audio playback error:", err);
          stopAudio();
        });
      };

      playNext(0);
    },
    [playingParagraphId, stopAudio]
  );

  return {
    playingSentenceId,
    playingParagraphId,
    playSentenceAudio,
    playParagraphAudio,
    stopAudio,
  };
}

