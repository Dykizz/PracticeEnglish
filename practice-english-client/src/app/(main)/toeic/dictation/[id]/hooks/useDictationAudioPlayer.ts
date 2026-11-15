"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ToeicTranscriptSentenceDto } from "@/types/toeic-dto";

interface UseDictationAudioPlayerOptions {
  audioUrl?: string | null;
  activeSentence: ToeicTranscriptSentenceDto | null;
}

/**
 * Quản lý phát audio theo từng đoạn câu (startSeconds -> endSeconds),
 * hỗ trợ lặp đoạn, điều chỉnh tốc độ và cập nhật tiến độ thanh phát mỗi 50ms.
 */
export function useDictationAudioPlayer({
  audioUrl,
  activeSentence,
}: UseDictationAudioPlayerOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [segmentProgress, setSegmentProgress] = useState<number>(0);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsPlaying(false);
  }, []);

  const resetSegmentProgress = useCallback(() => {
    setSegmentProgress(0);
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (!isPlaying || !activeSentence) return;

    const startSec = Math.max(0, activeSentence.startSeconds ?? 0);
    const endSec = activeSentence.endSeconds;

    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;

      if (endSec != null && endSec > startSec) {
        const ratio = Math.min(
          100,
          Math.max(0, ((audio.currentTime - startSec) / (endSec - startSec)) * 100)
        );
        setSegmentProgress(ratio);

        if (audio.currentTime >= endSec) {
          if (isLooping) {
            audio.currentTime = startSec;
            setSegmentProgress(0);
          } else {
            audio.pause();
            setIsPlaying(false);
            setSegmentProgress(100);
          }
        }
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeSentence, isLooping]);

  const playSentence = useCallback(
    (fromStart = false) => {
      const audio = audioRef.current;
      if (!audio || !audioUrl || !activeSentence) return;

      const startSec = Math.max(0, activeSentence.startSeconds ?? 0);
      const endSec = activeSentence.endSeconds;

      if (
        fromStart ||
        audio.currentTime < startSec ||
        (endSec != null && audio.currentTime >= endSec - 0.05)
      ) {
        audio.currentTime = startSec;
        setSegmentProgress(0);
      }

      audio.playbackRate = playbackRate;
      setIsPlaying(true);
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    },
    [audioUrl, activeSentence, playbackRate]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      playSentence(false);
    }
  }, [isPlaying, playSentence]);

  const toggleLoop = useCallback(() => {
    const next = !isLooping;
    setIsLooping(next);
    if (next && !isPlaying) {
      playSentence(false);
    }
  }, [isLooping, isPlaying, playSentence]);

  return {
    audioRef,
    isPlaying,
    setIsPlaying,
    playbackRate,
    setPlaybackRate,
    isLooping,
    toggleLoop,
    segmentProgress,
    resetSegmentProgress,
    stopAudio,
    playSentence,
    togglePlay,
  };
}
