"use client";

import { useState } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { SpeakingModelSentenceItem } from "@/components/speaking-practice/SpeakingModelSentenceItem";
import { SpeakingCombinedSpeechPlayer } from "@/components/speaking-practice/SpeakingCombinedSpeechPlayer";
import { countWords } from "@/lib/utils";
import { SpeakingPracticeFormData } from "@/types/speaking-practice";

export interface SpeakingPracticePreviewStepProps {
  data: SpeakingPracticeFormData;
}

export function SpeakingPracticePreviewStep({
  data,
}: SpeakingPracticePreviewStepProps) {
  const [activeSentenceAudio, setActiveSentenceAudio] = useState<string | null>(null);

  const { generalInfo, modelAnswer } = data;
  const { title, imageUrl, prepTimeTotal, speakTimeTotal } = generalInfo;
  const { sections, fullAudioUrl } = modelAnswer;

  const fullModelScript = sections.map((s) => s.english).join(" ");
  const fullModelScriptVi = sections.map((s) => s.vietnamese).filter(Boolean).join(" ");
  const wordCount = countWords(fullModelScript);

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-foreground">
            Xem trước: {title || "Đề bài chưa đặt tên"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Thời gian: {prepTimeTotal}s chuẩn bị / {speakTimeTotal}s trả lời • Bài mẫu:{" "}
            {wordCount} từ
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
        <div className="lg:col-span-5 space-y-3">
          {imageUrl && (
            <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden border border-border/70 shadow-xs bg-muted">
              <Image src={imageUrl} alt="Preview" fill className="object-cover" unoptimized />
            </div>
          )}

          <SpeakingCombinedSpeechPlayer
            englishText={fullModelScript}
            vietnameseText={fullModelScriptVi}
            audioUrl={fullAudioUrl}
          />
        </div>

        <div className="lg:col-span-7 space-y-3.5">
          <span className="text-sm sm:text-base font-bold text-foreground">
            Nội dung bài mẫu 5 câu:
          </span>
          <div className="space-y-3.5">
            {sections.map((section) => (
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
        </div>
      </div>
    </Card>
  );
}
