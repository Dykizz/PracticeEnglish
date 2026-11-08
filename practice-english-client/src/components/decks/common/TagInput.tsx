"use client";

import { useState, useRef, KeyboardEvent, ClipboardEvent } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function TagInput({
  value,
  onChange,
  placeholder = "Nhập cụm từ rồi nhấn Enter hoặc dấu phẩy...",
  disabled = false,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInputValue("");
  };

  const removeTag = (indexToRemove: number) => {
    onChange(value.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    const items = pasted
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !value.includes(s));
    if (items.length > 0) {
      onChange([...value, ...items]);
    }
    setInputValue("");
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      addTag(inputValue);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="min-h-10 w-full rounded-xl border border-input bg-card/60 px-3 py-1.5 text-xs flex flex-wrap items-center gap-1.5 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all cursor-text shadow-2xs"
    >
      {value.map((tag, idx) => (
        <Badge
          key={`${tag}-${idx}`}
          variant="secondary"
          className="h-6 gap-1 px-2 text-[11px] font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-colors"
        >
          <span>{tag}</span>
          {!disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(idx);
              }}
              className="size-3.5 rounded-full inline-flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer"
              title={`Xóa ${tag}`}
            >
              <X className="size-2.5" />
            </button>
          )}
        </Badge>
      ))}

      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        disabled={disabled}
        onChange={(e) => {
          const val = e.target.value;
          if (val.endsWith(",")) {
            addTag(val.slice(0, -1));
          } else {
            setInputValue(val);
          }
        }}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={handleBlur}
        placeholder={value.length === 0 ? placeholder : "Thêm cụm khác..."}
        className="flex-1 min-w-[120px] bg-transparent outline-none placeholder:text-muted-foreground/60 text-xs text-foreground py-0.5"
      />
    </div>
  );
}

