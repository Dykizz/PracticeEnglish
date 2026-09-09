"use client";

import { useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TranslationInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  disabled?: boolean;
}

export function TranslationInput({
  value,
  onChange,
  onSubmit,
  isSubmitting = false,
  disabled = false,
}: TranslationInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!disabled) {
      textareaRef.current?.focus();
    }
  }, [disabled]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (value.trim() && !isSubmitting && !disabled) {
        onSubmit();
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl border border-border/80 bg-background shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
        <textarea
          ref={textareaRef}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập bản dịch tiếng Anh của bạn tại đây..."
          rows={4}
          className="w-full resize-none bg-transparent p-4 sm:p-5 text-base sm:text-lg text-foreground placeholder:text-muted-foreground/60 outline-none leading-relaxed disabled:opacity-60"
        />

        <div className="flex items-center justify-end px-4 sm:px-5 py-2 border-t border-border/50 text-xs text-muted-foreground bg-muted/15 rounded-b-2xl">
          <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground/80">
            <span>Nhấn</span>
            <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono">
              Ctrl
            </kbd>
            <span>+</span>
            <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono">
              Enter
            </kbd>
            <span>để nộp bài</span>
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={onSubmit}
          disabled={!value.trim() || isSubmitting || disabled}
          size="default"
          className="h-10 px-6 gap-2 rounded-xl text-sm font-semibold shadow-sm"
        >
          <Send className="size-4" />
          <span>{isSubmitting ? "Đang đánh giá..." : "Kiểm tra đáp án"}</span>
        </Button>
      </div>
    </div>
  );
}
