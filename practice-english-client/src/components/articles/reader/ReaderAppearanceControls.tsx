"use client";

import { ReadingFontFamily, ReadingPaperTheme } from "@/types/article";
import { cn } from "@/lib/utils";

const PAPER_THEMES: { id: ReadingPaperTheme; label: string; activeClass?: string }[] = [
  { id: "modern", label: "Sáng" },
  {
    id: "sepia",
    label: "Giấy ấm",
    activeClass: "bg-[#fbf4e6] text-[#6b3510] font-bold shadow-xs border border-[#e0cfad]",
  },
  {
    id: "charcoal",
    label: "Đêm",
    activeClass: "bg-[#1f2026] text-white font-bold shadow-xs border border-[#373a46]",
  },
];

const FONT_SIZES = [
  { value: "sm", label: "A-" },
  { value: "base", label: "A" },
  { value: "lg", label: "A+" },
] as const;

interface ReaderAppearanceControlsProps {
  fontSize: "sm" | "base" | "lg";
  onFontSizeChange: (size: "sm" | "base" | "lg") => void;
  fontFamily: ReadingFontFamily;
  onFontFamilyChange: (family: ReadingFontFamily) => void;
  paperTheme: ReadingPaperTheme;
  onPaperThemeChange: (theme: ReadingPaperTheme) => void;
  variant?: "toolbar" | "zen";
}

export function ReaderAppearanceControls({
  fontSize,
  onFontSizeChange,
  fontFamily,
  onFontFamilyChange,
  paperTheme,
  onPaperThemeChange,
  variant = "toolbar",
}: ReaderAppearanceControlsProps) {
  const groupClass =
    variant === "zen"
      ? "flex items-center gap-1 bg-black/10 dark:bg-white/10 p-1 rounded-xl"
      : "flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-xl";

  const inactiveTextClass =
    variant === "zen"
      ? "opacity-75 hover:opacity-100"
      : "text-muted-foreground hover:text-foreground";

  return (
    <div className="flex items-center flex-wrap gap-2">
      <div className={groupClass}>
        {FONT_SIZES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => onFontSizeChange(value)}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer",
              fontSize === value ? "bg-card text-foreground shadow-xs" : inactiveTextClass
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={groupClass}>
        {(["sans", "serif"] as const).map((family) => (
          <button
            key={family}
            type="button"
            onClick={() => onFontFamilyChange(family)}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer",
              family === "serif" && "font-serif",
              fontFamily === family
                ? "bg-card text-foreground shadow-xs font-bold"
                : inactiveTextClass
            )}
          >
            {family === "sans" ? "Sans" : "Serif"}
          </button>
        ))}
      </div>

      <div className={groupClass}>
        {PAPER_THEMES.map(({ id, label, activeClass }) => (
          <button
            key={id}
            type="button"
            onClick={() => onPaperThemeChange(id)}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
              paperTheme === id
                ? activeClass || "bg-card text-foreground shadow-xs font-bold"
                : inactiveTextClass
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

