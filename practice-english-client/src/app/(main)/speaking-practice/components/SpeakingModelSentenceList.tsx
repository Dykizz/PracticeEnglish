"use client";

import { useState } from "react";
import { Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SpeakingModelAnswer } from "@/types/speaking-practice";
import { SpeakingModelSentenceItem } from "@/components/speaking-practice/SpeakingModelSentenceItem";
import { SpeakingCombinedSpeechPlayer } from "@/components/speaking-practice/SpeakingCombinedSpeechPlayer";

interface SpeakingModelSentenceListProps {
  modelAnswer: SpeakingModelAnswer;
}

export function SpeakingModelSentenceList({
  modelAnswer,
}: SpeakingModelSentenceListProps) {
  const [activeSentenceAudio, setActiveSentenceAudio] = useState<string | null>(null);

  const combinedSpeech =
    modelAnswer.sections
      ?.map((s) => s.english)
      .filter(Boolean)
      .join(" ") || "";

  const combinedSpeechVi =
    modelAnswer.sections
      ?.map((s) => s.vietnamese)
      .filter(Boolean)
      .join(" ") || "";

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-5 sm:p-6 bg-card space-y-4">
      <div className="flex flex-wrap items-center justify-between border-b border-border/50 pb-3.5 gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Layers className="size-4.5 text-primary" />
            <h3 className="font-bold text-base text-foreground">
              2. Khung 5 câu bài mẫu & Ngữ điệu (30s)
            </h3>
            <Badge
              variant="outline"
              className="text-[11px] font-bold text-primary border-primary/30 bg-primary/5 px-2 py-0 h-5 rounded-md hidden sm:inline-flex"
            >
              5 bước chuẩn
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Cấu trúc 5 bước chuẩn hóa TOEIC Speaking Part 2
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {modelAnswer.sections.map((section) => (
          <SpeakingModelSentenceItem
            key={section.type}
            section={section}
            isActiveAudio={activeSentenceAudio === section.type}
            onToggleAudio={() =>
              setActiveSentenceAudio(
                activeSentenceAudio === section.type ? null : section.type
              )
            }
          />
        ))}
      </div>

      <SpeakingCombinedSpeechPlayer
        englishText={combinedSpeech}
        vietnameseText={combinedSpeechVi}
        audioUrl={modelAnswer.fullAudioUrl}
        className="pt-2 border-t border-border/60"
      />
    </Card>
  );
}
