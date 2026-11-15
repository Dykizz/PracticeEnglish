"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface UseToeicAudioProps {
  audioUrl?: string;
  isContinuousSimulation?: boolean; // Ở chế độ thi thử, khóa thao tác tua audio
  autoPlay?: boolean;
  volume?: number;
  onEnded?: () => void;
}

export function useToeicAudio({
  audioUrl,
  isContinuousSimulation = false,
  autoPlay = false,
  volume: externalVolume = 0.8,
  onEnded,
}: UseToeicAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const onEndedRef = useRef(onEnded);
  const externalVolumeRef = useRef(externalVolume);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(externalVolume);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    const clamped = Math.min(1, Math.max(0, externalVolume));
    externalVolumeRef.current = clamped;
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, [externalVolume]);

  useEffect(() => {
    if (!audioUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
    } else {
      audioRef.current.src = audioUrl;
    }

    const audio = audioRef.current;
    audio.volume = externalVolumeRef.current;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      onEndedRef.current?.();
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    if (autoPlay) {
      audio.play().catch(() => {
        // Bỏ qua lỗi chặn tự động phát của trình duyệt
      });
    }

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.pause();
    };
  }, [audioUrl, autoPlay]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {
        // Bỏ qua lỗi chặn tự động phát của trình duyệt
      });
    }
  }, [isPlaying]);

  const skipSeconds = useCallback(
    (delta: number) => {
      if (isContinuousSimulation || !audioRef.current) return;
      audioRef.current.currentTime = Math.max(
        0,
        Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + delta)
      );
    },
    [isContinuousSimulation]
  );

  const seekTo = useCallback(
    (seconds: number) => {
      if (isContinuousSimulation || !audioRef.current) return;
      audioRef.current.currentTime = Math.max(
        0,
        Math.min(audioRef.current.duration || 0, seconds)
      );
    },
    [isContinuousSimulation]
  );

  const changeSpeed = useCallback((rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  const changeVolume = useCallback((val: number) => {
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.volume = next ? 0 : volume;
      }
      return next;
    });
  }, [volume]);

  return {
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    volume,
    isMuted,
    togglePlay,
    skipSeconds,
    seekTo,
    changeSpeed,
    changeVolume,
    toggleMute,
  };
}

