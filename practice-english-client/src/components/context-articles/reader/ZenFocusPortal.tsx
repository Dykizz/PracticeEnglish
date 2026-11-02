"use client";

import { createPortal } from "react-dom";
import { X, BookOpen } from "lucide-react";
import {
  ContextArticle,
  ReadingPaperTheme,
  ReadingFontFamily,
} from "@/types/vocabulary";
import { ReaderThemeStyle } from "./reader-theme";
import { cn } from "@/lib/utils";

interface ZenFocusPortalProps {
  isOpen: boolean;
  article: ContextArticle;
  themeStyle: ReaderThemeStyle;
  paperTheme: ReadingPaperTheme;
  fontFamily: ReadingFontFamily;
  fontSize: "sm" | "base" | "lg";
  onSelectPaperTheme: (theme: ReadingPaperTheme) => void;
  onSelectFontFamily: (family: ReadingFontFamily) => void;
  onSelectFontSize: (size: "sm" | "base" | "lg") => void;
  onCloseZen: () => void;
  onToggleVocabDrawer: () => void;
  isVocabDrawerOpen?: boolean;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}

const THEMES = [
  { id: "modern", label: "Sáng" },
  { id: "sepia", label: "Giấy ấm" },
  { id: "charcoal", label: "Đêm" },
] as const;

const FONT_SIZES = [
  { s: "sm", label: "A-" },
  { s: "base", label: "A" },
  { s: "lg", label: "A+" },
] as const;

export function ZenFocusPortal({
  isOpen, article, themeStyle, paperTheme, fontFamily, fontSize,
  onSelectPaperTheme, onSelectFontFamily, onSelectFontSize, onCloseZen,
  onToggleVocabDrawer, isVocabDrawerOpen = false, sidebar, children,
}: ZenFocusPortalProps) {
  const totalVocabCount = article.totalVocabularies || article.vocabularies?.length || 0;

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      style={themeStyle.fontStyle}
      className={cn(
        "fixed inset-0 z-[100] flex flex-col transition-colors duration-300 overflow-hidden",
        themeStyle.canvasClass
      )}
    >
      {/* Vùng nội dung đọc (Header + Main) co giãn mượt mà khi mở Sổ từ vựng */}
      <div
        className={cn(
          "flex flex-col flex-1 min-h-0 transition-all duration-300 ease-in-out",
          isVocabDrawerOpen && "lg:mr-[400px] xl:mr-[420px]"
        )}
      >
        <header className="shrink-0 border-b border-black/10 dark:border-white/10 bg-card/60 backdrop-blur-md py-3">
          <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 md:px-8 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCloseZen}
                title="Thoát chế độ Zen (Esc)"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/80 hover:bg-muted text-xs font-bold transition-all cursor-pointer"
              >
                <X className="size-3.5" />
                <span>Thoát Zen (Esc)</span>
              </button>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-bold tracking-tight">Chế độ Đọc Zen Sách In</span>
                <span className="text-[11px] opacity-70">
                  {article.topicName || "Chung"} • {article.readTimeMinutes} phút đọc
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-black/10 dark:bg-white/10 p-1 rounded-xl">
                {THEMES.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectPaperTheme(id as ReadingPaperTheme)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                      paperTheme === id ? "bg-card text-foreground shadow-xs font-bold" : "opacity-75 hover:opacity-100"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-black/10 dark:bg-white/10 p-1 rounded-xl text-xs">
                {(["sans", "serif"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onSelectFontFamily(f)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg cursor-pointer transition-all",
                      f === "serif" && "font-serif",
                      fontFamily === f ? "bg-card text-foreground font-bold shadow-xs" : "opacity-75 hover:opacity-100"
                    )}
                  >
                    {f === "sans" ? "Sans" : "Serif"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-black/10 dark:bg-white/10 p-1 rounded-xl text-xs">
                {FONT_SIZES.map(({ s, label }) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onSelectFontSize(s)}
                    className={cn("px-1.5 py-0.5 rounded cursor-pointer", fontSize === s && "bg-card text-foreground font-bold")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleVocabDrawer}
                className={cn(
                  "flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-all cursor-pointer shrink-0 whitespace-nowrap",
                  isVocabDrawerOpen ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                <BookOpen className="size-3.5" />
                <span>Từ vựng ({totalVocabCount})</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 py-8 sm:py-12">
          <div className="mx-auto max-w-4xl w-full">
            <div className="text-center mb-10 pb-6 border-b border-black/10 dark:border-white/10">
              <div className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">
                {article.topicName || "Chung"} • Trải nghiệm Đọc Zen
              </div>
              <h1 className="text-2xl sm:text-4xl font-heading font-extrabold tracking-tight mb-2">
                {article.titleEn}
              </h1>
              <p className="text-base sm:text-lg opacity-80 italic">
                {article.titleVi}
              </p>
            </div>

            <div>{children}</div>

            <div className="mt-16 pt-8 text-center text-xs opacity-60 border-t border-black/10 dark:border-white/10">
              <span>Nhấp vào từ hoặc bôi đen cụm từ để tra cứu tức thì hoặc nhấn <strong>Esc</strong> để trở về giao diện chính.</span>
            </div>
          </div>
        </main>
      </div>

      {sidebar}
    </div>,
    document.body
  );
}
