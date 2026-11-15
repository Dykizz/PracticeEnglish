"use client";

import { useCallback, useEffect, useRef } from "react";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { useToeicAudio } from "../hooks/useToeicAudio";

interface ToeicAudioPlayerProps {
  audioUrl?: string;
  isContinuousSimulation?: boolean;
  autoPlay?: boolean;
  volume?: number;
  onEnded?: () => void;
}

const NEXT_AUDIO_DELAY_MS = 1000;

function ContinuousSimulationPlayer({
  audioUrl,
  autoPlay = true,
  volume = 0.8,
  onEnded,
}: {
  audioUrl: string;
  autoPlay?: boolean;
  volume?: number;
  onEnded?: () => void;
}) {
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const handleAudioEnded = useCallback(() => {
    if (!onEndedRef.current) return;
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
    }
    advanceTimerRef.current = setTimeout(() => {
      onEndedRef.current?.();
    }, NEXT_AUDIO_DELAY_MS);
  }, []);

  useToeicAudio({
    audioUrl,
    isContinuousSimulation: true,
    autoPlay,
    volume,
    onEnded: handleAudioEnded,
  });

  // Thi thử Full Test: phát audio ngầm và ẩn thanh điều khiển tua
  return null;
}

export default function ToeicAudioPlayer({
  audioUrl,
  isContinuousSimulation = false,
  autoPlay = false,
  volume = 0.8,
  onEnded,
}: ToeicAudioPlayerProps) {
  if (!audioUrl) return null;

  if (isContinuousSimulation) {
    return (
      <ContinuousSimulationPlayer
        key={audioUrl}
        audioUrl={audioUrl}
        autoPlay={autoPlay}
        volume={volume}
        onEnded={onEnded}
      />
    );
  }

  return (
    <AudioPlayer
      key={audioUrl}
      src={audioUrl}
      variant="inline"
      autoPlay={autoPlay}
      showSpeedControl={true}
      className="rounded-none border-border/80 bg-card shadow-2xs"
    />
  );
}
