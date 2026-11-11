"use client";

import { Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ParagraphRawTextareasProps {
  englishText: string;
  vietnameseText: string;
  enSentencesCount: number;
  viSentencesCount: number;
  onParagraphTextChange: (
    field: "englishText" | "vietnameseText",
    value: string
  ) => void;
  onAutoSplit: () => void;
}

export function ParagraphRawTextareas({
  englishText,
  vietnameseText,
  enSentencesCount,
  viSentencesCount,
  onParagraphTextChange,
  onAutoSplit,
}: ParagraphRawTextareasProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm sm:text-base font-semibold text-foreground/90">
          Văn bản đoạn văn (Dán nguyên đoạn văn bản)
        </h4>
        <span className="text-xs text-muted-foreground">
          Tự động nhận diện dấu kết thúc hoặc xuống dòng
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Đoạn tiếng Anh */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label className="text-sm sm:text-base font-semibold text-foreground/90">
              Đoạn tiếng Anh
            </label>
            <span className="text-muted-foreground font-medium">
              {enSentencesCount} câu phát hiện
            </span>
          </div>
          <Textarea
            rows={4}
            value={englishText || ""}
            onChange={(e) =>
              onParagraphTextChange("englishText", e.target.value)
            }
            placeholder="Dán hoặc nhập toàn bộ đoạn văn tiếng Anh vào đây..."
            className="text-sm! md:text-base! leading-relaxed bg-background p-3.5 rounded-xl min-h-[110px] resize-y"
          />
        </div>

        {/* Đoạn tiếng Việt */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label className="text-sm sm:text-base font-semibold text-foreground/90">
              Bản dịch tiếng Việt
            </label>
            <span className="text-muted-foreground font-medium">
              {viSentencesCount} câu phát hiện
            </span>
          </div>
          <Textarea
            rows={4}
            value={vietnameseText || ""}
            onChange={(e) =>
              onParagraphTextChange("vietnameseText", e.target.value)
            }
            placeholder="Dán hoặc nhập toàn bộ bản dịch tiếng Việt tương ứng vào đây..."
            className="text-sm! md:text-base! leading-relaxed bg-background p-3.5 rounded-xl min-h-[110px] resize-y"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="text-xs sm:text-sm text-muted-foreground">
          Sau khi dán văn bản, bấm nút bên phải để tự động đồng bộ và ghép cặp câu bên dưới.
        </p>
        <Button
          type="button"
          size="sm"
          onClick={onAutoSplit}
          className="rounded-xl h-9 sm:h-10 px-4 text-sm font-semibold gap-1.5 cursor-pointer bg-primary text-primary-foreground self-start sm:self-auto shrink-0"
        >
          <Wand2 className="size-4" />
          <span>Đồng bộ & phân tách câu</span>
        </Button>
      </div>
    </div>
  );
}

