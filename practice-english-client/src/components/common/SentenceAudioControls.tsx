"use client";

import { Volume2, Sparkles, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface SentenceAudioControlsProps {
  audioUrl?: string | null;
  isGenerating?: boolean;
  isPlayerOpen: boolean;
  onTogglePlayer: () => void;
  onGenerateAudio?: () => void;
  onRemoveAudio?: () => void;
  className?: string;
}

export function SentenceAudioControls({
  audioUrl,
  isGenerating = false,
  isPlayerOpen,
  onTogglePlayer,
  onGenerateAudio,
  onRemoveAudio,
  className,
}: SentenceAudioControlsProps) {
  const hasAudio = Boolean(audioUrl);

  const handleToggle = () => {
    if (!hasAudio && !isPlayerOpen) {
      toast.warning("Vui lòng bấm 'Sinh audio câu này' để tạo giọng đọc trước khi nghe thử.");
      return;
    }
    onTogglePlayer();
  };

  return (
    <div className={cn("flex items-center gap-2 self-end sm:self-auto flex-wrap", className)}>
      {/* Nút Sinh audio câu này / Sinh lại audio */}
      {onGenerateAudio && (
        <Button
          type="button"
          size="xs"
          variant="outline"
          disabled={isGenerating}
          onClick={onGenerateAudio}
          className="rounded-xl text-xs font-semibold gap-1.5 h-8.5 px-3 cursor-pointer shadow-2xs hover:bg-muted/60"
        >
          {isGenerating ? (
            <>
              <Loader2 className="size-3.5 animate-spin text-primary" />
              <span>Đang sinh...</span>
            </>
          ) : (
            <>
              <Sparkles className="size-3.5 text-amber-500 fill-amber-500/20" />
              <span>{hasAudio ? "Sinh lại audio" : "Sinh audio câu này"}</span>
            </>
          )}
        </Button>
      )}

      {/* Nút Nghe thử / Ẩn player — chỉ hiển thị khi đã có audio hoặc đang mở player */}
      {(hasAudio || isPlayerOpen) && (
        <Button
          type="button"
          size="xs"
          variant={isPlayerOpen ? "default" : "outline"}
          onClick={handleToggle}
          className="rounded-xl text-xs font-semibold gap-1.5 h-8.5 px-3 cursor-pointer"
          title={isPlayerOpen ? "Ẩn thanh player" : "Mở player nghe thử"}
        >
          <Volume2 className="size-3.5" />
          <span>{isPlayerOpen ? "Ẩn player" : "Nghe thử"}</span>
        </Button>
      )}

      {/* Nút gỡ audio nếu đã có */}
      {hasAudio && onRemoveAudio && (
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={onRemoveAudio}
          className="size-8.5 p-0 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer"
          title="Gỡ audio câu này"
        >
          <Trash2 className="size-3.5" />
        </Button>
      )}
    </div>
  );
}

/**
 * Khung phát audio dạng inline kèm sóng âm (Waveform),
 * hiển thị ngay bên dưới câu khi Admin bấm "Nghe thử".
 */
export function SentenceAudioPlayerInline({
  audioUrl,
  isOpen,
  onClose,
}: {
  audioUrl?: string | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen || !audioUrl) return null;

  return (
    <div className="p-3 rounded-xl bg-muted/40 border border-primary/20 animate-in fade-in duration-150">
      <AudioPlayer
        src={audioUrl}
        variant="inline"
        autoPlay
        onClose={onClose}
      />
    </div>
  );
}

