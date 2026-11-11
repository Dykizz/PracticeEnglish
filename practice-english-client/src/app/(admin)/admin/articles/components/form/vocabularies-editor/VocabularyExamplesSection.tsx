"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { VocabularyItem } from "@/types/vocabulary";
import {
  SentenceAudioControls,
  SentenceAudioPlayerInline,
} from "@/components/common/SentenceAudioControls";

interface VocabularyExamplesSectionProps {
  item: VocabularyItem;
  isPlayerOpen: boolean;
  isGeneratingAudio: boolean;
  onTogglePlayer: () => void;
  onGenerateAudio: () => void;
  onRemoveAudio: () => void;
  previewAudioUrl?: string | null;
  onFieldChange: <K extends keyof VocabularyItem>(
    field: K,
    value: VocabularyItem[K]
  ) => void;
}

export function VocabularyExamplesSection({
  item,
  isPlayerOpen,
  isGeneratingAudio,
  onTogglePlayer,
  onGenerateAudio,
  onRemoveAudio,
  previewAudioUrl,
  onFieldChange,
}: VocabularyExamplesSectionProps) {
  const effectiveAudioUrl = item.exampleAudioUrl || item.audioUrl || previewAudioUrl;

  // Quản lý chuỗi thô để tránh lỗi nuốt dấu phẩy khi người dùng gõ cụm từ
  const [collocationsText, setCollocationsText] = useState(
    () => item.collocations?.join(", ") || ""
  );

  // Đồng bộ khi item thay đổi từ bên ngoài (e.g. đổi thẻ hoặc JSON import)
  const [prevItemId, setPrevItemId] = useState(item.id);
  const [prevCollocations, setPrevCollocations] = useState(item.collocations);

  if (item.id !== prevItemId) {
    setPrevItemId(item.id);
    setPrevCollocations(item.collocations);
    setCollocationsText(item.collocations?.join(", ") || "");
  } else if (item.collocations !== prevCollocations) {
    const currentJoined = (item.collocations || []).join(", ");
    const prevJoined = (prevCollocations || []).join(", ");
    setPrevCollocations(item.collocations);
    if (currentJoined !== prevJoined) {
      setCollocationsText(currentJoined);
    }
  }

  const handleCollocationsChange = (val: string) => {
    // Chỉ cập nhật chuỗi thô nội bộ khi gõ phím, không gửi mảng lên cha để tránh nuốt dấu phẩy
    setCollocationsText(val);
  };

  const handleCollocationsBlur = () => {
    // Chuẩn hóa định dạng và chỉ gửi mảng lên component cha khi blur
    const list = collocationsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    onFieldChange("collocations", list);
    setCollocationsText(list.join(", "));
  };

  return (
    <>
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Câu ví dụ trong bài
          </label>

          {/* Cụm điều khiển audio câu ví dụ: Sinh audio / Nghe thử / Gỡ */}
          <SentenceAudioControls
            audioUrl={effectiveAudioUrl}
            isGenerating={isGeneratingAudio}
            isPlayerOpen={isPlayerOpen}
            onTogglePlayer={onTogglePlayer}
            onGenerateAudio={onGenerateAudio}
            onRemoveAudio={onRemoveAudio}
          />
        </div>

        {/* Thanh AudioPlayer inline khi bấm Nghe thử */}
        <SentenceAudioPlayerInline
          audioUrl={effectiveAudioUrl}
          isOpen={isPlayerOpen}
          onClose={onTogglePlayer}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Textarea
              value={item.example || ""}
              onChange={(e) => onFieldChange("example", e.target.value)}
              placeholder="Câu văn trích từ bài học có chứa từ này..."
              rows={2}
              className="rounded-xl text-sm! md:text-base! leading-relaxed bg-background p-3 min-h-[68px] resize-y font-normal"
            />
          </div>

          <div className="space-y-1.5">
            <Textarea
              value={item.exampleVi || ""}
              onChange={(e) => onFieldChange("exampleVi", e.target.value)}
              placeholder="Bản dịch tiếng Việt của câu ví dụ..."
              rows={2}
              className="rounded-xl text-sm! md:text-base! leading-relaxed bg-background p-3 min-h-[68px] resize-y font-normal"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Mẹo ghi nhớ nhanh
          </label>
          <Input
            value={item.mnemonic || ""}
            onChange={(e) => onFieldChange("mnemonic", e.target.value)}
            placeholder="e.g. Nhớ tới 'Serene' (bình yên) + 'Dip' (chạm khẽ)..."
            className="rounded-xl h-11 text-base md:text-base bg-background font-medium"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Cụm từ hay đi kèm (phân cách bằng dấu phẩy)
          </label>
          <Input
            value={collocationsText}
            onChange={(e) => handleCollocationsChange(e.target.value)}
            onBlur={handleCollocationsBlur}
            placeholder="pure serendipity, happy serendipity..."
            className="rounded-xl h-11 text-base md:text-base bg-background font-medium"
          />
        </div>
      </div>
    </>
  );
}

