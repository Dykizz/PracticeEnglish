import { useState, useRef, useEffect } from "react";
import { Plus, ListOrdered, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SentenceItemCard } from "./SentenceItemCard";
import { SentenceNavPanel } from "./SentenceNavPanel";
import { CreateEssaySentencePayload } from "@/types/essay";

interface EssaySentencesStepProps {
  sentences: CreateEssaySentencePayload[];
  onChange: (sentences: CreateEssaySentencePayload[]) => void;
  onSyncToEssay?: () => void;
  onSplitFromEssay?: () => void;
}

export function EssaySentencesStep({
  sentences,
  onChange,
  onSyncToEssay,
  onSplitFromEssay,
}: EssaySentencesStepProps) {
  const [activeOrderIndex, setActiveOrderIndex] = useState<number | null>(1);
  const [highlightedOrderIndex, setHighlightedOrderIndex] = useState<number | null>(null);
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleSelectSentence = (orderIndex: number) => {
    setActiveOrderIndex(orderIndex);
    setHighlightedOrderIndex(orderIndex);

    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }

    const card = document.getElementById(`sentence-card-${orderIndex}`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    highlightTimerRef.current = setTimeout(() => {
      setHighlightedOrderIndex(null);
    }, 2000);
  };

  const handleAddSentence = () => {
    const nextOrder = sentences.length + 1;
    onChange([
      ...sentences,
      {
        orderIndex: nextOrder,
        vietnameseText: "",
        englishText: "",
        alternativeAnswers: [],
        vocabularyHints: [],
        grammarHints: [],
      },
    ]);

    setTimeout(() => {
      handleSelectSentence(nextOrder);
    }, 100);
  };

  const handleUpdateSentence = (
    index: number,
    updated: CreateEssaySentencePayload
  ) => {
    onChange(sentences.map((s, i) => (i === index ? updated : s)));
  };

  const handleMoveSentence = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sentences.length) return;

    const copy = [...sentences];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    // Chuẩn hóa lại orderIndex tuần tự từ 1 sau khi hoán đổi vị trí
    const updated = copy.map((s, i) => ({ ...s, orderIndex: i + 1 }));
    onChange(updated);
    handleSelectSentence(targetIndex + 1);
  };

  const handleDeleteSentence = (index: number) => {
    const deletedOrder = index + 1;
    const filtered = sentences.filter((_, i) => i !== index);
    // Tự động đánh số lại orderIndex liên tục sau khi xóa một câu
    const updated = filtered.map((s, i) => ({ ...s, orderIndex: i + 1 }));
    onChange(updated);

    if (activeOrderIndex === deletedOrder) {
      const nextActive = Math.min(deletedOrder, updated.length);
      setActiveOrderIndex(nextActive > 0 ? nextActive : null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="text-base font-semibold text-foreground flex items-center gap-2">
            <ListOrdered className="size-5 text-primary" />
            <span>Danh sách các câu luyện dịch ({sentences.length})</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Học viên sẽ lần lượt luyện tập dịch từng câu theo thứ tự đã sắp xếp bên dưới.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onSyncToEssay && sentences.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSyncToEssay}
              className="gap-2 h-9 sm:h-10 text-sm font-medium rounded-xl border-border/80 hover:bg-muted/80 text-foreground px-3.5"
              title="Ghép các câu hiện tại thành bài văn mẫu hoàn chỉnh ở Bước 1"
            >
              <RefreshCw className="size-4 text-primary" />
              <span className="hidden sm:inline">Đồng bộ sang bài văn mẫu</span>
            </Button>
          )}

          <Button
            type="button"
            onClick={handleAddSentence}
            size="sm"
            className="gap-2 h-9 sm:h-10 text-sm font-semibold rounded-xl px-4"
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
            <p className="text-base font-semibold text-foreground">Chưa có câu luyện tập nào</p>
            <p className="text-sm text-muted-foreground">
              Tách tự động từ bài văn mẫu ở Bước 1 hoặc nhấn nút &ldquo;Thêm câu mới&rdquo; để bắt đầu soạn.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {onSplitFromEssay && (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={onSplitFromEssay}
                className="rounded-xl text-sm font-semibold h-10 px-4 gap-2 shadow-2xs"
              >
                <Sparkles className="size-4" />
                <span>Tách từ bài văn mẫu ở Bước 1</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSentence}
              className="rounded-xl text-sm font-medium h-10 px-4 gap-2"
            >
              <Plus className="size-4" />
              <span>Thêm câu đầu tiên</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Thanh điều hướng câu (flex row) */}
          <SentenceNavPanel
            sentences={sentences}
            activeOrderIndex={activeOrderIndex}
            onSelectSentence={handleSelectSentence}
          />

          {/* Danh sách các câu luyện tập (Full width) */}
          <div className="space-y-3 max-h-[calc(100vh-260px)] min-h-[400px] overflow-y-auto pr-1">
            {sentences.map((sentence, index) => (
              <SentenceItemCard
                key={index}
                sentence={sentence}
                index={index}
                total={sentences.length}
                isHighlighted={highlightedOrderIndex === sentence.orderIndex}
                onFocus={() => setActiveOrderIndex(sentence.orderIndex)}
                onChange={(updated) => handleUpdateSentence(index, updated)}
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
