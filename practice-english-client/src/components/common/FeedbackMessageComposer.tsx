"use client";

import { useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_FEEDBACK_IMAGES,
  useFeedbackImageAttachments,
} from "@/components/common/useFeedbackImageAttachments";
import { FeedbackStatus } from "@/types/feedback";

interface FeedbackMessageComposerProps {
  placeholder: string;
  isSubmitting: boolean;
  onSubmit: (
    content: string,
    attachments: File[],
    nextStatus?: FeedbackStatus
  ) => Promise<void>;
  showResolveAction?: boolean;
  submitLabel?: string;
}

export function FeedbackMessageComposer({
  placeholder,
  isSubmitting,
  onSubmit,
  showResolveAction = false,
  submitLabel = "Gửi phản hồi",
}: FeedbackMessageComposerProps) {
  const [content, setContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    attachments,
    addFiles,
    removeAttachment,
    clearAttachments,
    handleClipboardPaste,
  } = useFeedbackImageAttachments();

  const canSend =
    !isSubmitting && (content.trim().length > 0 || attachments.length > 0);

  const handleSend = async (nextStatus?: FeedbackStatus) => {
    if (!canSend) return;
    await onSubmit(
      content.trim(),
      attachments.map((a) => a.file),
      nextStatus
    );
    setContent("");
    clearAttachments();
  };

  return (
    <div
      onPaste={handleClipboardPaste}
      className="space-y-2 pt-2 border-t border-border/60"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          const selected = Array.from(e.target.files ?? []);
          addFiles(selected);
          e.target.value = "";
        }}
      />

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attachments.map((item) => (
            <div
              key={item.id}
              className="relative size-16 rounded-xl border border-border overflow-hidden bg-muted/40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt="Ảnh đính kèm"
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAttachment(item.id)}
                aria-label="Gỡ ảnh đính kèm"
                className="absolute top-0.5 right-0.5 size-4.5 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black cursor-pointer"
              >
                <X className="size-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            handleSend();
          }
        }}
        rows={2}
        maxLength={2000}
        placeholder={placeholder}
        className="rounded-xl resize-none text-sm"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isSubmitting || attachments.length >= MAX_FEEDBACK_IMAGES}
            onClick={() => fileInputRef.current?.click()}
            title="Đính kèm ảnh (tối đa 3 ảnh, hỗ trợ dán Ctrl+V)"
            className="h-8 px-2.5 rounded-xl gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ImagePlus className="size-3.5" />
            <span>
              Ảnh ({attachments.length}/{MAX_FEEDBACK_IMAGES})
            </span>
          </Button>
          <span className="text-[11px] text-muted-foreground tabular-nums hidden sm:inline">
            {content.length}/2000
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant={showResolveAction ? "outline" : "default"}
            size="sm"
            disabled={!canSend}
            onClick={() => handleSend()}
            className="rounded-xl gap-1.5 text-xs font-semibold cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
            <span>{submitLabel}</span>
          </Button>

          {showResolveAction && (
            <Button
              type="button"
              size="sm"
              disabled={!canSend}
              onClick={() => handleSend(FeedbackStatus.Resolved)}
              className="rounded-xl gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Gửi &amp; Đã giải quyết</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
