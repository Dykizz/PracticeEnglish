"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { speakWord } from "@/lib/speech";

export function useArticleDetailAudio() {
  const [playingSentenceId, setPlayingSentenceId] = useState<string | null>(null);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
    };
  }, []);

  const handlePlaySentence = (sentId: string, audioUrl?: string | null) => {
    if (!audioUrl) {
      toast.info("Câu này chưa có file audio AI. Bạn có thể bấm 'Chỉnh sửa' để sinh audio.");
      return;
    }

    if (playingSentenceId === sentId) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      setPlayingSentenceId(null);
      return;
    }

    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }

    const audio = new Audio(audioUrl);
    activeAudioRef.current = audio;
    setPlayingSentenceId(sentId);
    audio.play().catch((e) => {
      console.error("Lỗi phát âm thanh câu:", e);
      setPlayingSentenceId(null);
    });
    audio.onended = () => {
      setPlayingSentenceId(null);
      activeAudioRef.current = null;
    };
    audio.onerror = () => {
      setPlayingSentenceId(null);
      activeAudioRef.current = null;
      toast.error("Không thể phát file âm thanh này.");
    };
  };

  const handlePlayWord = (wId: string, word: string) => {
    setPlayingWordId(wId);
    speakWord(word).finally(() => setPlayingWordId(null));
  };

  return {
    playingSentenceId,
    playingWordId,
    handlePlaySentence,
    handlePlayWord,
  };
}

