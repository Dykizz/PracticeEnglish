"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { ArticleSentenceDto } from "@/types/article";
import { speakWord, stopSpeech } from "@/lib/speech";

export function useArticleDetailAudio() {
  const [playingSentenceId, setPlayingSentenceId] = useState<string | null>(null);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const [playingExampleId, setPlayingExampleId] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const sessionTokenRef = useRef(0);

  const stopAllPlayback = useCallback(() => {
    sessionTokenRef.current += 1;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.onended = null;
      activeAudioRef.current.onerror = null;
      activeAudioRef.current = null;
    }
    stopSpeech();
    setPlayingSentenceId(null);
    setPlayingExampleId(null);
    setIsPlayingAll(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAllPlayback();
    };
  }, [stopAllPlayback]);

  const handlePlaySentence = (sentId: string, audioUrl?: string | null) => {
    if (!audioUrl) {
      toast.info("Câu này chưa có file audio AI. Bạn có thể bấm 'Sinh âm thanh AI'.");
      return;
    }

    if (playingSentenceId === sentId && !isPlayingAll) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();
    const token = sessionTokenRef.current;
    const audio = new Audio(audioUrl);
    activeAudioRef.current = audio;
    setPlayingSentenceId(sentId);

    audio.play().catch((e) => {
      console.error("Lỗi phát âm thanh câu:", e);
      if (token === sessionTokenRef.current) stopAllPlayback();
    });
    audio.onended = () => {
      if (token === sessionTokenRef.current) stopAllPlayback();
    };
    audio.onerror = () => {
      if (token === sessionTokenRef.current) {
        stopAllPlayback();
        toast.error("Không thể phát file âm thanh này.");
      }
    };
  };

  const handlePlayAllSentences = (sentences: ArticleSentenceDto[]) => {
    if (isPlayingAll) {
      stopAllPlayback();
      return;
    }

    const playable = (sentences || []).filter((s) =>
      Boolean(s.audioUrl || s.englishText?.trim())
    );
    if (playable.length === 0) {
      toast.info("Bài đọc chưa có nội dung câu để phát.");
      return;
    }

    stopAllPlayback();
    const token = sessionTokenRef.current;
    setIsPlayingAll(true);

    const playNext = (index: number) => {
      if (token !== sessionTokenRef.current) return;
      if (index >= playable.length) {
        stopAllPlayback();
        return;
      }

      const sent = playable[index];
      setPlayingSentenceId(sent.id);

      if (sent.audioUrl) {
        const audio = new Audio(sent.audioUrl);
        activeAudioRef.current = audio;
        audio.onended = () => {
          if (token === sessionTokenRef.current) playNext(index + 1);
        };
        audio.onerror = () => {
          if (token === sessionTokenRef.current) playNext(index + 1);
        };
        audio.play().catch(() => {
          if (token === sessionTokenRef.current && sent.englishText?.trim()) {
            speakWord(sent.englishText.trim()).finally(() => {
              if (token === sessionTokenRef.current) playNext(index + 1);
            });
          } else if (token === sessionTokenRef.current) {
            playNext(index + 1);
          }
        });
        return;
      }

      speakWord(sent.englishText?.trim() || "").finally(() => {
        if (token === sessionTokenRef.current) playNext(index + 1);
      });
    };

    playNext(0);
  };

  const handlePlayExample = (vocabId: string, audioUrl?: string | null, exampleText?: string | null) => {
    if (playingExampleId === vocabId) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();
    const token = sessionTokenRef.current;

    // Nếu đã có file âm thanh AI Kokoro từ Background Job
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      setPlayingExampleId(vocabId);
      audio.play().catch((e) => {
        console.error("Lỗi phát audio ví dụ:", e);
        if (token === sessionTokenRef.current) stopAllPlayback();
      });
      audio.onended = () => {
        if (token === sessionTokenRef.current) stopAllPlayback();
      };
      audio.onerror = () => {
        if (token === sessionTokenRef.current) {
          stopAllPlayback();
          toast.error("Không thể phát file âm thanh câu ví dụ.");
        }
      };
      return;
    }

    // Nếu chưa có file âm thanh AI thì fallback phát âm qua trình duyệt Web Speech
    if (exampleText?.trim()) {
      setPlayingExampleId(vocabId);
      speakWord(exampleText).finally(() => {
        if (token === sessionTokenRef.current) setPlayingExampleId(null);
      });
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
    isPlayingAll,
    handlePlaySentence,
    handlePlayAllSentences,
    handlePlayWord,
    handlePlayExample,
  };
}
