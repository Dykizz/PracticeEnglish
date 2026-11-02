"use client";

import { useState } from "react";
import { Plus, Layers, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContextParagraph } from "@/types/vocabulary";
import { countWords } from "@/lib/utils";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { AdminStepHeader } from "@/components/admin/AdminStepHeader";
import { useParagraphsAudio } from "@/hooks/useParagraphsAudio";
import { ParagraphCard } from "./ParagraphCard";
import { QuickImportParagraphsModal } from "./QuickImportParagraphsModal";

interface ParagraphsEditorStepProps {
  paragraphs: ContextParagraph[];
  onChange: (paragraphs: ContextParagraph[]) => void;
}

export function ParagraphsEditorStep({
  paragraphs,
  onChange,
}: ParagraphsEditorStepProps) {
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const {
    activePlayerSentenceId,
    generatingSentenceId,
    isGeneratingBulkAudio,
    bulkProgressText,
    totalSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleSentenceAudio,
    handleBulkGenerateAudio,
  } = useParagraphsAudio(paragraphs, onChange);

  // Thêm một đoạn văn mới
  const handleAddParagraph = () => {
    const newParaId = `p-${Date.now().toString(36)}`;
    const newSentId = `s-${Date.now().toString(36)}-1`;

    const newParagraph: ContextParagraph = {
      id: newParaId,
      paragraphIndex: paragraphs.length + 1,
      englishText: "",
      vietnameseText: "",
      sentences: [{
        id: newSentId,
        paragraphIndex: paragraphs.length + 1,
        orderIndex: 0,
        englishText: "",
        vietnameseText: "",
      }],
    };

    onChange([...paragraphs, newParagraph]);
  };

  // Cập nhật một đoạn văn tại vị trí index
  const handleUpdateParagraph = (index: number, updated: ContextParagraph) => {
    const newParagraphs = [...paragraphs];
    newParagraphs[index] = updated;
    onChange(newParagraphs);
  };

  // Xóa đoạn văn
  const handleRemoveParagraph = (index: number) => {
    onChange(paragraphs.filter((_, idx) => idx !== index));
  };

  const totalWords = paragraphs.reduce(
    (acc, p) => acc + countWords(p.englishText),
    0
  );

  return (
    <div className="space-y-6">
      {/* Banner tiêu đề & Thao tác */}
      <AdminStepHeader
        title="Đoạn văn & Từng cặp câu song ngữ"
        description="Dán cả đoạn hoặc toàn bộ bài viết để hệ thống tự động phân tách câu và ghép phụ đề song ngữ 1:1."
        badge={
          <Badge variant="secondary" className="text-xs sm:text-sm font-medium px-3 py-1">
            {paragraphs.length} đoạn • {totalSentences} câu • ~{totalWords} từ
            {totalSentences > 0 ? ` • ${audioCount}/${totalSentences} audio` : ""}
          </Badge>
        }
      >
        {/* Nút sinh giọng đọc hàng loạt */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleBulkGenerateAudio}
          disabled={isGeneratingBulkAudio || totalSentences === 0}
          className="rounded-xl h-9 px-3.5 text-xs sm:text-sm font-medium cursor-pointer"
          title="Sinh giọng đọc AI Kokoro cho toàn bộ câu trong bài"
        >
          {isGeneratingBulkAudio ? (
            <>
              <Loader2 className="size-3.5 animate-spin text-primary" />
              <span>Đang sinh ({bulkProgressText})...</span>
            </>
          ) : (
            <span>Sinh giọng đọc AI</span>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsImportModalOpen(true)}
          className="rounded-xl h-9 px-3.5 text-xs sm:text-sm font-medium cursor-pointer"
        >
          <span>Nhập nhanh toàn bài</span>
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={handleAddParagraph}
          className="rounded-xl h-9 px-3.5 text-xs sm:text-sm font-medium cursor-pointer bg-primary text-primary-foreground"
        >
          <Plus className="size-3.5" />
          <span>Thêm đoạn văn</span>
        </Button>
      </AdminStepHeader>

      {/* Danh sách đoạn văn hoặc Empty State */}
      {paragraphs.length === 0 ? (
        <AdminEmptyState
          icon={Layers}
          title="Chưa có đoạn văn nào trong bài đọc"
          description="Bạn có thể dùng tính năng &ldquo;Nhập nhanh toàn bài&rdquo; để dán toàn bộ bài đọc song ngữ chỉ trong 1 lần, hoặc bấm &ldquo;Thêm đoạn văn&rdquo; để tự tạo từng đoạn."
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsImportModalOpen(true)}
            className="h-10 px-4 rounded-xl gap-2 cursor-pointer text-sm font-semibold border-border/80 shadow-xs"
          >
            <span>Nhập nhanh toàn bài</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleAddParagraph}
            className="h-10 px-4 rounded-xl gap-2 cursor-pointer text-sm font-semibold bg-primary text-primary-foreground shadow-xs"
          >
            <Plus className="size-4" />
            <span>Thêm đoạn văn đầu tiên</span>
          </Button>
        </AdminEmptyState>
      ) : (
        paragraphs.map((para, pIdx) => (
          <ParagraphCard
            key={para.id || pIdx}
            paragraph={para}
            index={pIdx}
            canRemove={paragraphs.length > 1}
            onRemove={() => handleRemoveParagraph(pIdx)}
            onUpdate={(updated) => handleUpdateParagraph(pIdx, updated)}
            activePlayerSentenceId={activePlayerSentenceId}
            onTogglePlayer={handleTogglePlayer}
            generatingSentenceId={generatingSentenceId}
            onGenerateSentenceAudio={handleGenerateSingleSentenceAudio}
          />
        ))
      )}

      {/* Modal Nhập nhanh toàn bộ bài đọc */}
      <QuickImportParagraphsModal
        isOpen={isImportModalOpen}
        onOpenChange={setIsImportModalOpen}
        onApply={onChange}
      />
    </div>
  );
}
