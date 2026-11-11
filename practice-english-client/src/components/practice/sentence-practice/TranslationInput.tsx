"use client";

import { useEffect, useRef } from "react";
import { Send, Loader2 } from "lucide-react";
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
    <div className="space-y-0">
      <textarea
        ref={textareaRef}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Nhập bản dịch tiếng Anh của bạn tại đây..."
        rows={5}
        className="w-full resize-none bg-transparent p-4 sm:p-5 text-base sm:text-lg text-foreground placeholder:text-muted-foreground/50 outline-none leading-relaxed disabled:opacity-60"
      />

      <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-border/50 bg-muted/20">
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>Nhấn</span>
          <kbd className="px-1.5 py-0.5 rounded-md bg-muted border border-border text-[10px] font-mono shadow-2xs">
            Ctrl
          </kbd>
          <span>+</span>
          <kbd className="px-1.5 py-0.5 rounded-md bg-muted border border-border text-[10px] font-mono shadow-2xs">
            Enter
          </kbd>
          <span>để gửi bài</span>
        </span>

        <Button
          type="button"
          onClick={onSubmit}
          disabled={!value.trim() || isSubmitting || disabled}
          size="sm"
          className="h-8 px-4 gap-1.5 rounded-xl text-xs sm:text-sm font-semibold shadow-xs cursor-pointer ml-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Đang đánh giá...</span>
            </>
          ) : (
            <>
              <Send className="size-3.5" />
              <span>Kiểm tra đáp án</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
