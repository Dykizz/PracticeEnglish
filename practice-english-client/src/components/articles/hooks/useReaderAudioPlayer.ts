"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { ArticleSentenceDto } from "@/types/article";
import { speakWord, stopSpeech } from "@/lib/speech";

export type ReaderPlaybackRate = 0.75 | 1 | 1.25;
const PLAYBACK_RATE_ORDER: readonly ReaderPlaybackRate[] = [1, 1.25, 0.75];

interface QueueItem {
  id: string;
  audioUrl?: string | null;
  englishText: string;
}

export function useReaderAudioPlayer() {
  const [playingSentenceId, setPlayingSentenceId] = useState<string | null>(null);
  const [playingParagraphId, setPlayingParagraphId] = useState<string | null>(null);
  const [isPlayingArticle, setIsPlayingArticle] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<ReaderPlaybackRate>(1);

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const playbackRateRef = useRef<ReaderPlaybackRate>(1);
  const sessionTokenRef = useRef<number>(0);

  const releaseCurrentAudio = useCallback(() => {
    sessionTokenRef.current += 1;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.onended = null;
      activeAudioRef.current.onerror = null;
      activeAudioRef.current = null;
    }
    stopSpeech();
  }, []);

  const stopAudio = useCallback(() => {
    releaseCurrentAudio();
    setPlayingSentenceId(null);
    setPlayingParagraphId(null);
    setIsPlayingArticle(false);
  }, [releaseCurrentAudio]);

  useEffect(() => {
    return () => {
      releaseCurrentAudio();
    };
  }, [releaseCurrentAudio]);

  const cyclePlaybackRate = useCallback(() => {
    setPlaybackRate((prev) => {
      const idx = PLAYBACK_RATE_ORDER.indexOf(prev);
      const next = PLAYBACK_RATE_ORDER[(idx + 1) % PLAYBACK_RATE_ORDER.length];
      playbackRateRef.current = next;
      if (activeAudioRef.current) {
        activeAudioRef.current.playbackRate = next;
      }
      return next;
    });
  }, []);

  const playQueue = useCallback(
    (sentences: ArticleSentenceDto[]) => {
      const validQueue: QueueItem[] = (sentences || [])
        .filter((s) => Boolean(s.audioUrl || s.englishText?.trim()))
        .map((s) => ({
          id: s.id,
          audioUrl: s.audioUrl,
          englishText: s.englishText?.trim() ?? "",
        }));

      if (validQueue.length === 0) {
        toast.info("Chưa có nội dung âm thanh để phát.");
        stopAudio();
        return;
      }

      const token = sessionTokenRef.current;

      const playNext = (index: number) => {
        if (token !== sessionTokenRef.current) return;
        if (index >= validQueue.length) {
          stopAudio();
          return;
        }

        const item = validQueue[index];
        setPlayingSentenceId(item.id);

        if (item.audioUrl) {
          const audio = new Audio(item.audioUrl);
          audio.playbackRate = playbackRateRef.current;
          activeAudioRef.current = audio;

          audio.onended = () => {
            if (token === sessionTokenRef.current) playNext(index + 1);
          };
          audio.onerror = () => {
            if (token === sessionTokenRef.current) playNext(index + 1);
          };
          audio.play().catch(() => {
            if (token === sessionTokenRef.current) {
              speakWord(item.englishText, playbackRateRef.current).finally(() => {
                if (token === sessionTokenRef.current) playNext(index + 1);
              });
            }
          });
          return;
        }

        speakWord(item.englishText, playbackRateRef.current).finally(() => {
          if (token === sessionTokenRef.current) playNext(index + 1);
        });
      };

      playNext(0);
    },
    [stopAudio]
  );

  const playSentenceAudio = useCallback(
    (sentenceId: string, audioUrl?: string | null, englishText?: string) => {
      if (
        playingSentenceId === sentenceId &&
        !playingParagraphId &&
        !isPlayingArticle
      ) {
        stopAudio();
        return;
      }

      stopAudio();
      const token = sessionTokenRef.current;
      const fallbackText = englishText?.trim() ?? "";

      if (!audioUrl) {
        if (!fallbackText) {
          toast.info("Câu này chưa có dữ liệu phát âm.");
          return;
        }
        setPlayingSentenceId(sentenceId);
        speakWord(fallbackText, playbackRateRef.current).finally(() => {
          if (token === sessionTokenRef.current) {
            setPlayingSentenceId(null);
          }
        });
        return;
      }

      const audio = new Audio(audioUrl);
      audio.playbackRate = playbackRateRef.current;
      activeAudioRef.current = audio;
      setPlayingSentenceId(sentenceId);

      audio.onended = () => {
        if (token === sessionTokenRef.current) {
          setPlayingSentenceId(null);
          activeAudioRef.current = null;
        }
      };

      audio.onerror = () => {
        if (token !== sessionTokenRef.current) return;
        activeAudioRef.current = null;
        if (fallbackText) {
          speakWord(fallbackText, playbackRateRef.current).finally(() => {
            if (token === sessionTokenRef.current) setPlayingSentenceId(null);
          });
        } else {
          setPlayingSentenceId(null);
          toast.error("Không thể phát file âm thanh này.");
        }
      };

      audio.play().catch(() => {
        if (token === sessionTokenRef.current) {
          setPlayingSentenceId(null);
          activeAudioRef.current = null;
        }
      });
    },
    [playingSentenceId, playingParagraphId, isPlayingArticle, stopAudio]
  );

  const playParagraphAudio = useCallback(
    (paragraphId: string, sentences: ArticleSentenceDto[]) => {
      if (playingParagraphId === paragraphId && !isPlayingArticle) {
        stopAudio();
        return;
      }

      stopAudio();
      setPlayingParagraphId(paragraphId);
      setIsPlayingArticle(false);
      playQueue(sentences);
    },
    [playingParagraphId, isPlayingArticle, stopAudio, playQueue]
  );

  const playArticleAudio = useCallback(
    (sentences: ArticleSentenceDto[]) => {
      if (isPlayingArticle) {
        stopAudio();
        return;
      }

      stopAudio();
      setIsPlayingArticle(true);
      playQueue(sentences);
    },
    [isPlayingArticle, stopAudio, playQueue]
  );

  return {
    playingSentenceId,
    playingParagraphId,
    isPlayingArticle,
    playbackRate,
    cyclePlaybackRate,
    playSentenceAudio,
    playParagraphAudio,
    playArticleAudio,
    stopAudio,
  };
}
