"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Loader2,
  FastForward,
  Rewind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatTime } from "@/lib/utils";
import { useTtsAudio } from "@/hooks/useTts";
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
 * Trình phát âm thanh đa năng (AudioPlayer) hỗ trợ 3 giao diện:
 * - "full": Khung phát hoàn chỉnh kèm sóng âm (Waveform), tua nhanh/lùi, chỉnh tốc độ.
 * - "inline": Thanh phát ngang nhỏ gọn cho từng câu văn hoặc item danh sách.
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
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [hasRequestedAudio, setHasRequestedAudio] = useState(autoPlay);
  const playAfterLoadRef = useRef(false);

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

  const toggleMute = () => {
    if (!audioRef.current) return;
    const newMuted = !isMuted;
    audioRef.current.muted = newMuted;
    setIsMuted(newMuted);
  };

  if (variant === "inline") {
    return (
      <div
        className={cn(
          "flex items-center gap-2.5 p-2 px-3 rounded-xl bg-background/90 border border-primary/25 shadow-2xs backdrop-blur-xs transition-all",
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

        <Button
          size="sm"
          variant={isPlaying ? "default" : "secondary"}
          onClick={togglePlay}
          disabled={isLoading}
          className="size-8 rounded-lg p-0 shrink-0 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isPlaying ? (
            <Pause className="size-4 fill-current" />
          ) : (
            <Play className="size-4 fill-current ml-0.5" />
          )}
        </Button>

        <span className="text-[11px] font-mono text-muted-foreground w-8 shrink-0 text-right">
          {formatTime(currentTime)}
        </span>

        <div className="flex-1 min-w-[120px] px-1">
          <AudioWaveformVisualizer
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            audioSrc={audioSrc}
            barCount={42}
            height={28}
            onSeek={(newTime) => {
              if (audioRef.current) {
                audioRef.current.currentTime = newTime;
                setCurrentTime(newTime);
              }
            }}
          />
        </div>

        <span className="text-[11px] font-mono text-muted-foreground w-8 shrink-0">
          {formatTime(duration)}
        </span>

        {showSpeedControl && (
          <button
            type="button"
            onClick={() => {
              const speeds = [1.0, 0.8, 1.2];
              const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
              handleSpeedChange(speeds[nextIdx]);
            }}
            className="text-[11px] font-bold font-mono px-1.5 py-0.5 rounded-md bg-muted hover:bg-muted/80 text-foreground transition-colors shrink-0 cursor-pointer"
            title="Đổi tốc độ phát"
          >
            {playbackSpeed}x
          </button>
        )}

        {onClose && (
          <Button
            size="xs"
            variant="ghost"
            onClick={onClose}
            className="size-6 p-0 text-muted-foreground hover:text-foreground rounded-md shrink-0 cursor-pointer"
            title="Đóng thanh audio"
          >
            ✕
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-border/80 bg-card/90 p-3 sm:p-3.5 shadow-2xs backdrop-blur-xs space-y-2.5 transition-all",
        isPlaying && "border-primary/40 bg-primary/2 shadow-xs",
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

      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            onClick={togglePlay}
            disabled={isLoading}
            className="size-9 rounded-xl p-0 font-semibold shadow-xs cursor-pointer shrink-0 transition-transform active:scale-95 hover:scale-105"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="size-4.5 fill-current" />
            ) : (
              <Play className="size-4.5 fill-current ml-0.5" />
            )}
          </Button>

          <div className="flex items-center gap-0.5">
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => handleSkip(-3)}
              disabled={!audioSrc}
              className="h-7.5 px-2 rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer gap-0.5"
              title="Lùi 3s"
            >
              <Rewind className="size-3" />
              <span>3s</span>
            </Button>
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => handleSkip(3)}
              disabled={!audioSrc}
              className="h-7.5 px-2 rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer gap-0.5"
              title="Tiến 3s"
            >
              <span>3s</span>
              <FastForward className="size-3" />
            </Button>
          </div>

          <div className="text-xs font-mono select-none px-1">
            <span className="font-bold text-foreground">{formatTime(currentTime)}</span>
            <span className="mx-1 text-muted-foreground/60">/</span>
            <span className="text-muted-foreground">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {showSpeedControl && (
            <div className="flex items-center bg-muted/60 p-0.5 rounded-lg border border-border/50 text-[11px] font-mono">
              {[0.8, 1.0, 1.2].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handleSpeedChange(spd)}
                  className={cn(
                    "px-2 py-0.5 rounded-md transition-all cursor-pointer font-medium",
                    playbackSpeed === spd
                      ? "bg-background text-primary shadow-2xs font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {spd}x
                </button>
              ))}
            </div>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={handleReplay}
            disabled={!audioSrc}
            className="size-7.5 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
            title="Nghe lại từ đầu"
          >
            <RotateCcw className="size-3.5" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={toggleMute}
            className="size-7.5 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
            title={isMuted ? "Bật âm thanh" : "Tắt tiếng"}
          >
            {isMuted ? (
              <VolumeX className="size-4 text-destructive" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </Button>

          {onClose && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onClose}
              className="size-7.5 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer ml-1"
            >
              ✕
            </Button>
          )}
        </div>
      </div>

      <div className="pt-1 px-0.5">
        <AudioWaveformVisualizer
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          audioSrc={audioSrc}
          barCount={60}
          height={42}
          onSeek={(newTime) => {
            if (audioRef.current) {
              audioRef.current.currentTime = newTime;
              setCurrentTime(newTime);
            }
          }}
        />
      </div>
    </div>
  );
}
