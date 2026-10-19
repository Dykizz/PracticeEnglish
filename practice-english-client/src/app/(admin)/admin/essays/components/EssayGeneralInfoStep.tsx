import { useMemo } from "react";
import { TopicDto } from "@/types/topic";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface EssayGeneralInfoFormState {
  topicId: string;
  title: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  fullEnglishEssay: string;
  fullVietnameseEssay: string;
}

interface EssayGeneralInfoStepProps {
  topics: TopicDto[];
  data: EssayGeneralInfoFormState;
  onChange: <K extends keyof EssayGeneralInfoFormState>(
    field: K,
    value: EssayGeneralInfoFormState[K]
  ) => void;
  onSplitSentences?: () => void;
  
}

export function EssayGeneralInfoStep({
  topics,
  data,
  onChange,
  onSplitSentences,
}: EssayGeneralInfoStepProps) {
  const topicItems = useMemo(() => {
    const map: Record<string, string> = { none: "-- Chọn chủ đề --" };
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5 md:col-span-1">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Chủ đề liên kết <span className="text-destructive">*</span>
          </label>
          <Select
            items={topicItems}
            value={data.topicId || "none"}
            onValueChange={(val) => {
              onChange("topicId", val === "none" ? "" : (val as string));
            }}
          >
            <SelectTrigger className="h-11 w-full rounded-xl text-base md:text-base bg-background/50">
              <SelectValue placeholder="-- Chọn chủ đề --" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none" className="text-sm sm:text-base text-muted-foreground">
                -- Chọn chủ đề --
              </SelectItem>
              {topics.map((t) => (
                <SelectItem key={t.id} value={t.id} className="text-sm sm:text-base">
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Tiêu đề bài viết <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="Ví dụ: The Benefits of Learning a Second Language"
            value={data.title}
            onChange={(e) => onChange("title", e.target.value)}
            className="h-11 text-base md:text-base rounded-xl"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Đề bài (Tiếng Việt) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Mô tả yêu cầu đề bài bằng tiếng Việt..."
            value={data.vietnamesePrompt}
            onChange={(e) => onChange("vietnamesePrompt", e.target.value)}
            rows={3}
            className="text-base md:text-base rounded-xl resize-none leading-relaxed"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Đề bài (Tiếng Anh) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Mô tả yêu cầu đề bài bằng tiếng Anh..."
            value={data.englishPrompt}
            onChange={(e) => onChange("englishPrompt", e.target.value)}
            rows={3}
            className="text-base md:text-base rounded-xl resize-none leading-relaxed"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Bài viết mẫu hoàn chỉnh (Tiếng Việt) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Toàn bộ nội dung bài văn mẫu hoàn chỉnh bằng tiếng Việt..."
            value={data.fullVietnameseEssay}
            onChange={(e) => onChange("fullVietnameseEssay", e.target.value)}
            rows={10}
            className="text-base md:text-base rounded-xl leading-relaxed whitespace-pre-wrap"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Bài viết mẫu hoàn chỉnh (Tiếng Anh) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Toàn bộ nội dung bài văn mẫu hoàn chỉnh bằng tiếng Anh..."
            value={data.fullEnglishEssay}
            onChange={(e) => onChange("fullEnglishEssay", e.target.value)}
            rows={10}
            className="text-base md:text-base rounded-xl leading-relaxed whitespace-pre-wrap"
            required
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-muted/40 border border-border/70 rounded-2xl">
        <div className="space-y-0.5">
          <p className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-1.5">
            <Sparkles className="size-4.5 text-primary" />
            <span>Tự động tách câu luyện tập</span>
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Hệ thống sẽ bóc tách bài văn thành từng câu đơn lẻ tương ứng để học viên luyện dịch ở Bước 2.
          </p>
        </div>
        {onSplitSentences && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSplitSentences}
            className="gap-2 text-sm sm:text-base font-semibold rounded-xl shrink-0 h-10 sm:h-11 px-4 sm:px-5 bg-background/80 hover:bg-background border-primary/20 text-primary hover:text-primary hover:border-primary/40 shadow-2xs cursor-pointer"
          >
            <Sparkles className="size-4" />
            <span>Tự động tách các câu</span>
          </Button>
        )}
      </div>
    </div>
  );
}
