"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { speakWord } from "@/lib/speech";

export function useArticleDetailAudio() {
  const [playingSentenceId, setPlayingSentenceId] = useState<string | null>(null);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const [playingExampleId, setPlayingExampleId] = useState<string | null>(null);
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
      toast.info("Câu này chưa có file audio AI. Bạn có thể bấm 'Sinh âm thanh AI'.");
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
    setPlayingExampleId(null);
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

  const handlePlayExample = (vocabId: string, audioUrl?: string | null, exampleText?: string | null) => {
    if (playingExampleId === vocabId) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      setPlayingExampleId(null);
      return;
    }

    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }

    // Nếu đã có file âm thanh AI Kokoro từ Background Job
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      setPlayingExampleId(vocabId);
      setPlayingSentenceId(null);
      audio.play().catch((e) => {
        console.error("Lỗi phát audio ví dụ:", e);
        setPlayingExampleId(null);
      });
      audio.onended = () => {
        setPlayingExampleId(null);
        activeAudioRef.current = null;
      };
      audio.onerror = () => {
        setPlayingExampleId(null);
        activeAudioRef.current = null;
        toast.error("Không thể phát file âm thanh câu ví dụ.");
      };
      return;
    }

    // Nếu chưa có file âm thanh AI thì fallback phát âm qua trình duyệt Web Speech
    if (exampleText?.trim()) {
      setPlayingExampleId(vocabId);
      setPlayingSentenceId(null);
      speakWord(exampleText).finally(() => setPlayingExampleId(null));
      return;
    }

    toast.info("Từ vựng này chưa có nội dung câu ví dụ.");
  };

  const handlePlayWord = (wId: string, word: string) => {
    setPlayingWordId(wId);
    speakWord(word).finally(() => setPlayingWordId(null));
  };

  return {
    playingSentenceId,
    playingWordId,
    playingExampleId,
    handlePlaySentence,
    handlePlayWord,
    handlePlayExample,
  };
}
