"use client";

import { useState } from "react";
import { Check, Pipette } from "lucide-react";
import { cn } from "@/lib/utils";
import { isCustomColor } from "@/lib/deck-color-utils";

export const AVAILABLE_COLORS = [
  { value: "from-indigo-500 to-purple-600", label: "Tím Indigo" },
  { value: "from-teal-500 to-emerald-600", label: "Xanh Emerald" },
  { value: "from-amber-500 to-orange-600", label: "Cam Hổ phách" },
  { value: "from-sky-500 to-blue-600", label: "Xanh Dương" },
  { value: "from-rose-500 to-pink-600", label: "Hồng Rose" },
  { value: "from-violet-500 to-purple-600", label: "Tím Violet" },
];

interface DeckColorPickerProps {
  value: string;
  onChange: (val: string) => void;
}

export function DeckColorPicker({ value, onChange }: DeckColorPickerProps) {
  const isCustom = isCustomColor(value);
  const [hexBuffer, setHexBuffer] = useState(() =>
    isCustom ? value.replace(/^#/, "") : ""
  );

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9A-Fa-f]/g, "").slice(0, 6);
    setHexBuffer(raw);
    if (raw.length === 6 || raw.length === 3) {
      onChange(`#${raw}`);
    }
  };

  const handleHexBlur = () => {
    if (hexBuffer.length === 6 || hexBuffer.length === 3) {
      onChange(`#${hexBuffer}`);
    } else if (isCustom) {
      setHexBuffer(value.replace(/^#/, ""));
    }
  };

  const handleNativeColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setHexBuffer(newColor.replace(/^#/, ""));
    onChange(newColor);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-foreground">
          Bảng màu nhận diện
        </label>
        <span className="text-[11px] text-muted-foreground hidden sm:inline">
          Chọn sẵn hoặc tự do chọn mã màu
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {AVAILABLE_COLORS.map((c) => {
          const isSelected = value === c.value;
          return (
            <button
              key={c.value}
              type="button"
              onClick={() => {
                onChange(c.value);
                setHexBuffer("");
              }}
              className={cn(
                "size-8 rounded-full bg-gradient-to-r flex items-center justify-center transition-all cursor-pointer shadow-xs",
                c.value,
                isSelected
                  ? "ring-2 ring-primary ring-offset-2 scale-110 shadow-sm"
                  : "opacity-80 hover:opacity-100 hover:scale-105"
              )}
              title={c.label}
              aria-label={c.label}
            >
              {isSelected && <Check className="size-4 text-white drop-shadow-xs" />}
            </button>
          );
        })}

        {/* Nút Color Picker tự do */}
        <div className="relative flex items-center">
          <input
            type="color"
            id="deck-custom-color"
            value={isCustom ? value : `#${hexBuffer || "6366f1"}`}
            onChange={handleNativeColorChange}
            className="sr-only"
          />
          <label
            htmlFor="deck-custom-color"
            style={isCustom ? { background: value } : undefined}
            className={cn(
              "size-8 rounded-full flex items-center justify-center cursor-pointer transition-all shadow-xs border",
              isCustom
                ? "ring-2 ring-primary ring-offset-2 scale-110 shadow-sm border-transparent text-white"
                : "bg-muted/70 hover:bg-muted border-border/80 text-muted-foreground hover:text-foreground hover:scale-105"
            )}
            title="Mở bảng màu tự do (Color Picker)"
          >
            {isCustom ? (
              <Check className="size-4 text-white drop-shadow-xs" />
            ) : (
              <Pipette className="size-4" />
            )}
          </label>
        </div>

        {/* Ô nhập mã Hex */}
        <div className="flex items-center gap-1 bg-muted/40 border border-border/80 rounded-xl px-2.5 h-8 ml-auto sm:ml-1">
          <span className="text-xs font-mono font-medium text-muted-foreground">#</span>
          <input
            type="text"
            placeholder="6366F1"
            value={hexBuffer}
            onChange={handleHexChange}
            onBlur={handleHexBlur}
            maxLength={6}
            className="w-16 bg-transparent text-xs font-mono text-foreground uppercase placeholder:text-muted-foreground/50 focus:outline-none"
            title="Nhập mã màu Hex tự do (VD: 6366F1)"
          />
        </div>
      </div>
    </div>
  );
}
