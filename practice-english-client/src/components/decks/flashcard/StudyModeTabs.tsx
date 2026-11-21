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

const TRIGGER_BASE_CLASS =
  "!h-8 gap-1.5 text-xs font-bold py-1 px-3 rounded-xl data-active:bg-card data-active:shadow-xs transition-all cursor-pointer";

export function StudyModeTabs({ mode, onModeChange, effectiveMode }: StudyModeTabsProps) {
  return (
    <div className="flex justify-center pb-1">
      <Tabs
        value={mode}
        onValueChange={(val) => onModeChange(val as StudyMode)}
      >
        <TabsList className="!h-auto bg-muted/60 p-1 rounded-2xl border border-border/60 shadow-2xs flex-wrap justify-center gap-1">
          <TabsTrigger
            value={StudyMode.Flashcard}
            className={`${TRIGGER_BASE_CLASS} data-active:text-primary`}
          >
            <Layers className="size-3.5" />
            <span>Flashcard</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Quiz}
            className={`${TRIGGER_BASE_CLASS} data-active:text-primary`}
          >
            <HelpCircle className="size-3.5" />
            <span>Trắc nghiệm</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Typing}
            className={`${TRIGGER_BASE_CLASS} data-active:text-primary`}
          >
            <Keyboard className="size-3.5" />
            <span>Gõ chính tả</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Listening}
            className={`${TRIGGER_BASE_CLASS} data-active:text-teal-500`}
          >
            <Headphones className="size-3.5" />
            <span>Luyện nghe</span>
          </TabsTrigger>

          <TabsTrigger
            value={StudyMode.Random}
            className={`${TRIGGER_BASE_CLASS} data-active:text-amber-600 dark:data-active:text-amber-400`}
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
