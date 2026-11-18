"use client";

import { Layers, HelpCircle, Keyboard, Headphones, Dices } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudyMode } from "@/types/deck";

interface StudyModeTabsProps {
  mode: StudyMode;
  onModeChange: (mode: StudyMode) => void;
  effectiveMode?: StudyMode;
}

const SHORT_MODE_LABELS: Record<StudyMode, string> = {
  [StudyMode.Flashcard]: "Thẻ",
  [StudyMode.Quiz]: "Quiz",
  [StudyMode.Typing]: "Gõ",
  [StudyMode.Listening]: "Nghe",
  [StudyMode.Random]: "",
};

export function StudyModeTabs({ mode, onModeChange, effectiveMode }: StudyModeTabsProps) {
  return (
    <div className="flex justify-center pb-1 overflow-x-auto [scrollbar-width:none]">
      <Tabs
        value={mode}
        onValueChange={(val) => onModeChange(val as StudyMode)}
      >
        <TabsList className="bg-muted/60 p-1 rounded-2xl border border-border/60 shadow-2xs flex-wrap justify-center gap-0.5">
          <TabsTrigger
            value={StudyMode.Flashcard}
            className="gap-1.5 text-xs font-bold py-1.5 px-3 rounded-xl data-active:bg-card data-active:shadow-xs data-active:text-primary transition-all cursor-pointer"
          >
            <Layers className="size-3.5" />
            <span>Flashcard</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Quiz}
            className="gap-1.5 text-xs font-bold py-1.5 px-3 rounded-xl data-active:bg-card data-active:shadow-xs data-active:text-primary transition-all cursor-pointer"
          >
            <HelpCircle className="size-3.5" />
            <span>Trắc nghiệm</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Typing}
            className="gap-1.5 text-xs font-bold py-1.5 px-3 rounded-xl data-active:bg-card data-active:shadow-xs data-active:text-primary transition-all cursor-pointer"
          >
            <Keyboard className="size-3.5" />
            <span>Gõ chính tả</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Listening}
            className="gap-1.5 text-xs font-bold py-1.5 px-3 rounded-xl data-active:bg-card data-active:shadow-xs data-active:text-teal-500 transition-all cursor-pointer"
          >
            <Headphones className="size-3.5" />
            <span>Luyện nghe</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Random}
            className="gap-1.5 text-xs font-bold py-1.5 px-3 rounded-xl data-active:bg-card data-active:shadow-xs data-active:text-amber-600 dark:data-active:text-amber-400 transition-all cursor-pointer"
          >
            <Dices className="size-3.5 text-amber-500" />
            <span>Ngẫu nhiên</span>
            {mode === StudyMode.Random && effectiveMode && effectiveMode !== StudyMode.Random && (
              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-1.5 py-0.2 rounded-md">
                {SHORT_MODE_LABELS[effectiveMode] || ""}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
