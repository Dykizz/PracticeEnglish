"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Loader2,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatTime } from "@/lib/utils";
import { useTtsAudio } from "@/hooks/useTts";
import { useIsDesktopMd } from "@/hooks/useMediaQuery";
import { AudioWaveformVisualizer } from "./AudioWaveformVisualizer";

export interface AudioPlayerProps {
  src?: string | null;
  text?: string;
  variant?: "full" | "inline" | "mini";
  autoPlay?: boolean;
  onEnded?: () => void;
  onReady?: (url: string) => void;
  className?: string;
  showSpeedControl?: boolean;
  onClose?: () => void;
  title?: string;
}

/**
 * Trình phát âm thanh đa năng (AudioPlayer) phong cách EdTech hiện đại:
 * - "full": Giao diện thẻ Card hoàn chỉnh với Waveform trực quan, tua 5s, chỉnh tốc độ và âm lượng.
 * - "inline": Thanh phát ngang tinh gọn cho từng câu văn hoặc item danh sách.
 * - "mini": Nút play tối giản.
 * Tự động tích hợp sinh giọng đọc TTS nếu chỉ truyền prop `text`.
 */
export function AudioPlayer({
  src: initialSrc,
  text,
  variant = "full",
  autoPlay = false,
  onEnded,
  onReady,
  className,
  showSpeedControl = true,
  onClose,
  title,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [hasRequestedAudio, setHasRequestedAudio] = useState(autoPlay);
  const playAfterLoadRef = useRef(false);
  const isDesktopMd = useIsDesktopMd();

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { data: synthesizedUrl, isLoading: isTtsLoading } = useTtsAudio(
    { text, speed: 1.0 },
    { enabled: !initialSrc && !!text && (hasRequestedAudio || autoPlay) }
  );

  const audioSrc = initialSrc || synthesizedUrl || null;
  const isLoading = !initialSrc && !!text && isTtsLoading;

  useEffect(() => {
    if (audioSrc) {
      onReady?.(audioSrc);
      if (playAfterLoadRef.current) {
        playAfterLoadRef.current = false;
        audioRef.current?.play().then(() => setIsPlaying(true)).catch(console.warn);
      }
    }
  }, [audioSrc, onReady]);

  useEffect(() => {
    if (autoPlay && audioSrc && audioRef.current) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [autoPlay, audioSrc]);

  const togglePlay = () => {
    if (!audioSrc) {
      if (text) {
        playAfterLoadRef.current = true;
        setHasRequestedAudio(true);
      }
      return;
    }

    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((e) => console.warn("Audio play prevented:", e));
    }
  };

  const handleSkip = (seconds: number) => {
    if (!audioRef.current || !duration) return;
    const newTime = Math.max(0, Math.min(duration, audioRef.current.currentTime + seconds));
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleReplay = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    setCurrentTime(0);
    audioRef.current.play();
    setIsPlaying(true);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
      if (newVolume === 0) {
        audioRef.current.muted = true;
        setIsMuted(true);
      } else if (isMuted) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const newMuted = !isMuted;
    audioRef.current.muted = newMuted;
    setIsMuted(newMuted);
  };

  // Biến thể thu gọn cho từng dòng câu/từ
  if (variant === "inline") {
    const speedButton = showSpeedControl ? (
      <button
        type="button"
        onClick={() => {
          const speeds = [1.0, 0.8, 1.2];
          const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
          handleSpeedChange(speeds[nextIdx]);
        }}
        className="text-[11px] font-bold font-mono px-2 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground transition-colors shrink-0 cursor-pointer"
        title="Đổi tốc độ phát"
      >
        {playbackSpeed}x
      </button>
    ) : null;

    const closeButton = onClose ? (
      <Button
        size="xs"
        variant="ghost"
        onClick={onClose}
        className="size-6 p-0 text-muted-foreground hover:text-foreground rounded-md shrink-0 cursor-pointer"
        title="Đóng thanh audio"
      >
        ✕
      </Button>
    ) : null;

    return (
      <div
        className={cn(
          "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 p-2.5 px-3 rounded-xl bg-background/90 border border-primary/25 shadow-2xs backdrop-blur-xs transition-all min-w-0",
          className
        )}
      >
        {audioSrc && (
          <audio
            ref={audioRef}
            src={audioSrc}
            onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
            onLoadedMetadata={() => {
              const dur = audioRef.current?.duration || 0;
              if (isFinite(dur)) setDuration(dur);
            }}
            onEnded={() => {
              setIsPlaying(false);
              onEnded?.();
            }}
          />
        )}

        <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSkip(-5)}
              disabled={isLoading || !audioSrc}
              className="size-8 sm:size-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors shrink-0 cursor-pointer disabled:opacity-40"
              title="Lùi 5 giây"
            >
              <RotateCcw className="size-3.5" />
            </button>

            <Button
              size="sm"
              variant={isPlaying ? "default" : "secondary"}
              onClick={togglePlay}
              disabled={isLoading}
              className="size-9 sm:size-8 rounded-lg p-0 shrink-0 cursor-pointer"
              title={isPlaying ? "Tạm dừng" : "Phát audio"}
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 fill-current ml-0.5" />
              )}
            </Button>

            <button
              type="button"
              onClick={() => handleSkip(5)}
              disabled={isLoading || !audioSrc}
              className="size-8 sm:size-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors shrink-0 cursor-pointer disabled:opacity-40"
              title="Tua tới 5 giây"
            >
              <RotateCw className="size-3.5" />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              disabled={isLoading || !audioSrc}
              className="text-[11px] font-medium px-2 py-1 rounded-md bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer disabled:opacity-40"
              title="Nghe lại từ đầu"
            >
              Nghe lại
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:hidden">
            {speedButton}
            {closeButton}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[11px] font-mono text-muted-foreground w-8 shrink-0 text-right tabular-nums">
            {formatTime(currentTime)}
          </span>

          <div className="flex-1 min-w-0 px-0.5">
            <AudioWaveformVisualizer
              currentTime={currentTime}
              duration={duration}
              isPlaying={isPlaying}
              audioSrc={audioSrc}
              barCount={isDesktopMd ? 42 : 24}
              height={28}
              onSeek={(newTime) => {
                if (audioRef.current) {
                  audioRef.current.currentTime = newTime;
                  setCurrentTime(newTime);
                }
              }}
            />
          </div>

          <span className="text-[11px] font-mono text-muted-foreground w-8 shrink-0 tabular-nums">
            {formatTime(duration)}
          </span>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            {speedButton}
            {closeButton}
          </div>
        </div>
      </div>
    );
  }

  // Biến thể đầy đủ (Studio Master)
  return (
    <div
      className={cn(
        "relative rounded-3xl border border-border/80 bg-card/95 p-3.5 sm:p-4.5 shadow-xs backdrop-blur-md space-y-3.5 transition-all duration-300",
        isPlaying && "border-primary/45 shadow-sm shadow-primary/5 bg-gradient-to-b from-card via-card to-primary/[0.03]",
        className
      )}
    >
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
          onLoadedMetadata={() => {
            const dur = audioRef.current?.duration || 0;
            if (isFinite(dur)) setDuration(dur);
          }}
          onEnded={() => {
            setIsPlaying(false);
            onEnded?.();
          }}
        />
      )}

      <div className="flex items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              "size-8 rounded-xl flex items-center justify-center transition-colors shrink-0",
              isPlaying
                ? "bg-primary text-primary-foreground shadow-xs shadow-primary/30"
                : "bg-muted/70 text-muted-foreground border border-border/60"
            )}
          >
            <Headphones className="size-4" />
          </div>
          <div className="min-w-0 flex items-center gap-2">
            <span className="font-semibold text-xs sm:text-sm text-foreground truncate">
              {title || "Audio"}
            </span>
            {isPlaying && (
              <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Đang phát</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs bg-muted/50 border border-border/60 px-2.5 py-1 rounded-xl shrink-0 shadow-2xs">
          <span className="font-bold text-foreground">{formatTime(currentTime)}</span>
          <span className="text-muted-foreground/50">/</span>
          <span className="text-muted-foreground">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="relative rounded-2xl bg-muted/20 border border-border/60 px-3 py-2 hover:border-primary/30 transition-colors">
        <AudioWaveformVisualizer
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          audioSrc={audioSrc}
          barCount={52}
          height={38}
          onSeek={(newTime) => {
            if (audioRef.current) {
              audioRef.current.currentTime = newTime;
              setCurrentTime(newTime);
            }
          }}
        />
      </div>

      <div className="flex items-center justify-between gap-3 select-none flex-wrap">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => handleSkip(-5)}
            disabled={!audioSrc}
            className="size-9 rounded-xl p-0 text-muted-foreground hover:text-foreground hover:bg-muted/80 cursor-pointer flex flex-col items-center justify-center gap-0.5"
            title="Lùi 5 giây (←)"
          >
            <RotateCcw className="size-3.5" />
            <span className="text-[9px] font-bold font-mono leading-none">5s</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="default"
            onClick={togglePlay}
            disabled={isLoading}
            className={cn(
              "size-10 sm:size-11 rounded-2xl p-0 font-semibold shadow-md shadow-primary/20 cursor-pointer shrink-0 transition-all active:scale-95 hover:scale-105",
              isPlaying
                ? "bg-primary text-primary-foreground ring-2 ring-primary/25"
                : "bg-primary text-primary-foreground"
            )}
            title={isPlaying ? "Tạm dừng (Phím Space)" : "Phát âm thanh (Phím Space)"}
          >
            {isLoading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="size-5 fill-current" />
            ) : (
              <Play className="size-5 fill-current ml-0.5" />
            )}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => handleSkip(5)}
            disabled={!audioSrc}
            className="size-9 rounded-xl p-0 text-muted-foreground hover:text-foreground hover:bg-muted/80 cursor-pointer flex flex-col items-center justify-center gap-0.5"
            title="Tiến 5 giây (→)"
          >
            <RotateCw className="size-3.5" />
            <span className="text-[9px] font-bold font-mono leading-none">5s</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleReplay}
            disabled={!audioSrc}
            className="size-8.5 rounded-xl p-0 text-muted-foreground hover:text-foreground hover:bg-muted/60 cursor-pointer hidden xs:flex items-center justify-center"
            title="Phát lại từ đầu"
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-2.5">
          {showSpeedControl && (
            <div className="flex items-center bg-muted/60 p-0.5 rounded-xl border border-border/70 text-[11px] font-mono shadow-2xs">
              {[0.8, 1.0, 1.2].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handleSpeedChange(spd)}
                  className={cn(
                    "px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg transition-all cursor-pointer font-medium",
                    playbackSpeed === spd
                      ? "bg-card text-primary shadow-2xs font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  title={`Tốc độ phát ${spd}x`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 pl-0.5">
            <button
              type="button"
              onClick={toggleMute}
              className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              title={isMuted ? "Bật âm thanh" : "Tắt tiếng"}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="size-4 text-destructive" />
              ) : (
                <Volume2 className="size-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-14 sm:w-18 h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
              title={`Âm lượng: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
            />
          </div>

          {onClose && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onClose}
              className="size-8 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer ml-1"
            >
              ✕
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
