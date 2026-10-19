"use client";

import { Plus, ListOrdered, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SentenceItemCard,
  EditableSentenceItem,
} from "@/components/admin/SentenceItemCard";
import { SentenceNavPanel } from "@/components/admin/SentenceNavPanel";
import { useSentenceList } from "@/hooks/useSentenceList";

export interface TranslationSentencesStepProps<
  T extends EditableSentenceItem = EditableSentenceItem
> {
  sentences: T[];
  onChange: (updater: T[] | ((prev: T[]) => T[])) => void;
  onSyncToSource?: () => void;
  onSplitFromSource?: () => void;
  title?: string;
  description?: string;
  sourceLabel?: string;
  syncButtonLabel?: string;
  splitButtonLabel?: string;
}

export function TranslationSentencesStep<T extends EditableSentenceItem>({
  sentences,
  onChange,
  onSyncToSource,
  onSplitFromSource,
  title = "Danh sách các câu luyện dịch",
  description = "Học viên sẽ lần lượt luyện tập dịch từng câu theo thứ tự đã sắp xếp bên dưới.",
  sourceLabel = "nội dung mẫu",
  syncButtonLabel,
  splitButtonLabel,
}: TranslationSentencesStepProps<T>) {
  const {
    activeOrderIndex,
    setActiveOrderIndex,
    highlightedOrderIndex,
    handleSelectSentence,
    handleAddSentence,
    handleUpdateSentence,
    handleMoveSentence,
    handleDeleteSentence,
  } = useSentenceList<T>({
    sentences,
    onChange,
    cardIdPrefix: "sentence-card-",
  });

  const onAddDefaultSentence = () => {
    handleAddSentence(
      (nextOrder) =>
        ({
          orderIndex: nextOrder,
          vietnameseText: "",
          englishText: "",
          alternativeAnswers: [],
          vocabularyHints: [],
          grammarHints: [],
        } as unknown as T)
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-base font-semibold text-foreground flex items-center gap-2">
            <ListOrdered className="size-5 text-primary" />
            <span>
              {title} ({sentences.length})
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {onSyncToSource && sentences.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSyncToSource}
              className="gap-2 h-9 sm:h-10 text-sm font-medium rounded-xl border-border/80 hover:bg-muted/80 text-foreground px-3.5 cursor-pointer"
              title={syncButtonLabel || `Ghép các câu hiện tại thành ${sourceLabel} ở Bước 1`}
            >
              <RefreshCw className="size-4 text-primary" />
              <span className="hidden sm:inline">
                {syncButtonLabel || `Đồng bộ sang ${sourceLabel}`}
              </span>
            </Button>
          )}

          <Button
            type="button"
            onClick={onAddDefaultSentence}
            size="sm"
            className="gap-2 h-9 sm:h-10 text-sm font-semibold rounded-xl px-4 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Thêm câu mới</span>
          </Button>
        </div>
      </div>

      {sentences.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center border border-dashed border-border rounded-2xl bg-muted/20 text-center gap-3">
          <ListOrdered className="size-10 text-muted-foreground/40" />
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground">
              Chưa có câu luyện tập nào
            </p>
            <p className="text-sm text-muted-foreground">
              Tách tự động từ {sourceLabel} ở Bước 1 hoặc nhấn nút &ldquo;Thêm câu mới&rdquo; để bắt đầu soạn.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {onSplitFromSource && (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={onSplitFromSource}
                className="rounded-xl text-sm font-semibold h-10 px-4 gap-2 shadow-2xs cursor-pointer"
              >
                <Sparkles className="size-4" />
                <span>
                  {splitButtonLabel || `Tách từ ${sourceLabel} ở Bước 1`}
                </span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddDefaultSentence}
              className="rounded-xl text-sm font-medium h-10 px-4 gap-2 cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Thêm câu đầu tiên</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <SentenceNavPanel
            sentences={sentences}
            activeOrderIndex={activeOrderIndex}
            onSelectSentence={handleSelectSentence}
          />

          <div className="space-y-3 max-h-[calc(100vh-260px)] min-h-[400px] overflow-y-auto px-2 pb-2 [scrollbar-width:thin] pr-1.5">
            {sentences.map((sentence, index) => (
              <SentenceItemCard
                key={index}
                sentence={sentence}
                index={index}
                total={sentences.length}
                isHighlighted={highlightedOrderIndex === sentence.orderIndex}
                onFocus={() => setActiveOrderIndex(sentence.orderIndex)}
                onChange={(updated) => handleUpdateSentence(index, updated as T)}
                onMoveUp={() => handleMoveSentence(index, "up")}
                onMoveDown={() => handleMoveSentence(index, "down")}
                onDelete={() => handleDeleteSentence(index)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
