"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { cn, formatTime } from "@/lib/utils";

export interface AudioWaveformVisualizerProps {
  currentTime: number;
  duration: number;
  isPlaying?: boolean;
  onSeek: (time: number) => void;
  audioSrc?: string | null;
  barCount?: number;
  height?: number | string;
  className?: string;
  showHoverTime?: boolean;
}

interface HoverState {
  index: number;
  time: number;
  x: number;
}


// Tạo các đỉnh sóng âm giả lập dạng nhịp nói tự nhiên khi đang tải hoặc không giải mã được audio
function generateFallbackPeaks(count: number, seedStr?: string): number[] {
  const seed = (seedStr || "english-speaking-voice")
    .split("")
    .reduce((acc, c) => (acc * 33 + c.charCodeAt(0)) % 10000, 77);

  const peaks: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    // Nhịp điệu phát âm tự nhiên: độ lên xuống của câu và quãng ngắt nghỉ ngắn giữa các mệnh đề
    const phraseEnvelope = Math.sin(t * Math.PI * 3.2) * 0.28 + 0.64;
    const vowelPeak = Math.sin(i * 1.5 + seed) * 0.26;
    const noise = (((seed + i * 19) % 23) / 23) * 0.18;
    const raw = phraseEnvelope + vowelPeak + noise;
    // Giới hạn biên độ tối thiểu 30% và tối đa 100% để các thanh sóng luôn dày dặn, rõ nét
    peaks.push(Math.max(0.3, Math.min(1.0, raw)));
  }
  return peaks;
}

// Giải mã file âm thanh qua Web Audio API thành mảng biên độ sóng âm đã chuẩn hóa
async function extractAudioPeaks(
  audioSrc: string,
  barCount: number,
  signal?: AbortSignal
): Promise<number[]> {
  const response = await fetch(audioSrc, { signal });
  const arrayBuffer = await response.arrayBuffer();
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Trình duyệt không hỗ trợ Web Audio API");
  }

  const audioCtx = new AudioContextClass();
  try {
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

    const rawData = audioBuffer.getChannelData(0);
    const samplesPerBar = Math.floor(rawData.length / barCount);
    if (samplesPerBar <= 0) return [];

    const calculatedPeaks: number[] = [];
    for (let i = 0; i < barCount; i++) {
      const start = i * samplesPerBar;
      const end = Math.min(start + samplesPerBar, rawData.length);
      let sum = 0;
      for (let j = start; j < end; j++) {
        sum += Math.abs(rawData[j]);
      }
      calculatedPeaks.push(sum / (end - start || 1));
    }

    const maxPeak = Math.max(...calculatedPeaks, 0.001);
    return calculatedPeaks.map((p) => {
      const ratio = p / maxPeak;
      // Hàm mũ (0.65) nén dải động âm thanh để các đoạn thì thầm hoặc ngắt câu vẫn hiển thị rõ ràng
      const boosted = Math.pow(Math.max(0, ratio), 0.65);
      return Math.max(0.28, Math.min(1.0, boosted));
    });
  } finally {
    audioCtx.close().catch(() => {});
  }
}

export function AudioWaveformVisualizer({
  currentTime,
  duration,
  isPlaying = false,
  onSeek,
  audioSrc,
  barCount = 28,
  height = 32,
  className,
  showHoverTime = true,
}: AudioWaveformVisualizerProps) {
  const fallbackPeaks = useMemo(
    () => generateFallbackPeaks(barCount, audioSrc || "empty"),
    [barCount, audioSrc]
  );

  const [decodedPeaksData, setDecodedPeaksData] = useState<{
    src: string;
    peaks: number[];
  } | null>(null);

  const peaks =
    decodedPeaksData &&
    decodedPeaksData.src === audioSrc &&
    decodedPeaksData.peaks.length === barCount
      ? decodedPeaksData.peaks
      : fallbackPeaks;

  const [isDragging, setIsDragging] = useState(false);
  const [hover, setHover] = useState<HoverState | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Trích xuất biên độ sóng âm thực tế từ file audio (hỗ trợ blob nội bộ hoặc URL khả dụng)
  useEffect(() => {
    if (!audioSrc) return;

    const controller = new AbortController();

    extractAudioPeaks(audioSrc, barCount, controller.signal)
      .then((extractedPeaks) => {
        if (!controller.signal.aborted) {
          setDecodedPeaksData({ src: audioSrc, peaks: extractedPeaks });
        }
      })
      .catch(() => {
        // Sóng âm giả lập đã được tính toán trong lúc render nếu quá trình giải mã audio thất bại
      });

    return () => {
      controller.abort();
    };
  }, [audioSrc, barCount]);

  const progressRatio =
    duration > 0 && Number.isFinite(duration)
      ? Math.max(0, Math.min(1, currentTime / duration))
      : 0;

  const handleSeekFromClientX = useCallback(
    (clientX: number) => {
      const container = containerRef.current;
      if (!container || !duration || !Number.isFinite(duration)) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0) return;

      const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      onSeek(pos * duration);
    },
    [duration, onSeek]
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleSeekFromClientX(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleSeekFromClientX(e.touches[0].clientX);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      handleSeekFromClientX(e.clientX);
    };
    const handleMouseUp = () => {
      setIsDragging(false);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleSeekFromClientX(e.touches[0].clientX);
      }
    };
    const handleTouchEnd = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isDragging, handleSeekFromClientX]);

  const handleContainerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container || !duration || !Number.isFinite(duration)) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0) return;

    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = x / rect.width;
    setHover({
      index: Math.floor(ratio * peaks.length),
      time: ratio * duration,
      x,
    });
  };

  const handleContainerMouseLeave = () => {
    setHover(null);
  };

  const totalBars = peaks.length;
  const barThreshold = totalBars > 0 ? 1 / totalBars : 0;

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onMouseMove={handleContainerMouseMove}
      onMouseLeave={handleContainerMouseLeave}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
      className={cn(
        "relative flex items-center gap-[1.5px] sm:gap-[2.5px] w-full min-w-0 overflow-hidden cursor-pointer select-none group py-0.5",
        className
      )}
      title="Nhấn hoặc kéo trên sóng âm để tua audio"
    >
      {/* Các cột sóng âm (Waveform Bars) */}
      {peaks.map((heightPercent, idx) => {
        const barRatio = (idx + 0.5) / totalBars;
        const isPlayed = barRatio <= progressRatio;
        const isHovered = hover !== null && idx <= hover.index;
        const isActivePlayHead =
          isPlaying && Math.abs(progressRatio - barRatio) <= barThreshold;

        return (
          <div
            key={idx}
            className="flex-1 flex items-center justify-center h-full min-w-[1px]"
          >
            <div
              className={cn(
                "w-full max-w-[4.5px] rounded-full transition-all duration-75",
                isPlayed
                  ? "bg-primary shadow-2xs group-hover:brightness-105"
                  : isHovered
                  ? "bg-primary/40"
                  : "bg-muted-foreground/25 dark:bg-muted-foreground/30 group-hover:bg-muted-foreground/40",
                isActivePlayHead && "scale-y-125 brightness-125 ring-1 ring-primary/40 shadow-xs"
              )}
              style={{
                height: `${Math.round(heightPercent * 100)}%`,
                minHeight: "6px",
                maxHeight: "100%",
              }}
            />
          </div>
        );
      })}

      {/* Tooltip hiển thị thời gian khi rê chuột (Hover Time Tooltip) */}
      {showHoverTime && hover !== null && (
        <div
          className="absolute -top-7 -translate-x-1/2 pointer-events-none px-2 py-0.5 rounded-lg bg-foreground text-background text-[10px] font-mono font-bold shadow-md whitespace-nowrap animate-in fade-in-50 zoom-in-95 duration-100 z-10"
          style={{ left: `${hover.x}px` }}
        >
          {formatTime(hover.time)}
        </div>
      )}
    </div>
  );
}
