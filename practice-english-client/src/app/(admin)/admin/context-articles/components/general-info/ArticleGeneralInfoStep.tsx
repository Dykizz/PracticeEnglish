"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTopics } from "@/hooks/useTopics";
import { ArticleLevel, ARTICLE_LEVEL_LABELS } from "@/types/context-article";
import { ArticlePublishStatusRow } from "./ArticlePublishStatusRow";

export interface ArticleGeneralInfoState {
  topicId: string;
  topicName: string;
  slug?: string;
  titleEn: string;
  titleVi: string;
  level: ArticleLevel;
  readTimeMinutes: number;
  summary: string;
  isPublished: boolean;
}

interface ArticleGeneralInfoStepProps {
  data: ArticleGeneralInfoState;
  onChange: <K extends keyof ArticleGeneralInfoState>(
    field: K,
    value: ArticleGeneralInfoState[K]
  ) => void;
}

export function ArticleGeneralInfoStep({
  data,
  onChange,
}: ArticleGeneralInfoStepProps) {
  const { data: topics = [] } = useTopics();

  const topicItems = useMemo(() => {
    const map: Record<string, string> = {};
    topics.forEach((t) => { map[t.id] = t.name; });
    return map;
  }, [topics]);

  const handleTopicChange = (topicId: string | null) => {
    if (!topicId) return;
    const selected = topics.find((t) => t.id === topicId);
    onChange("topicId", topicId);
    if (selected) onChange("topicName", selected.name);
  };

  return (
    <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5 md:col-span-1">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Chủ đề liên kết <span className="text-destructive">*</span>
          </label>
          <Select items={topicItems} value={data.topicId} onValueChange={handleTopicChange}>
            <SelectTrigger className="w-full h-11 rounded-xl text-base bg-background/50">
              <SelectValue placeholder="-- Chọn chủ đề --" />
            </SelectTrigger>
            <SelectContent>
              {topics.map((t) => (
                <SelectItem key={t.id} value={t.id} className="text-sm sm:text-base">
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Tiêu đề bài viết (Tiếng Anh) <span className="text-destructive">*</span>
          </label>
          <Input
            value={data.titleEn}
            onChange={(e) => onChange("titleEn", e.target.value)}
            placeholder="Ví dụ: The Art of Vietnamese Coffee: Slow Sips in a Fast World"
            className="h-11 text-base rounded-xl font-medium"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5 md:col-span-1">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Cấp độ bài đọc <span className="text-destructive">*</span>
          </label>
          <Select
            items={ARTICLE_LEVEL_LABELS}
            value={data.level}
            onValueChange={(val) => val && onChange("level", val as ArticleLevel)}
          >
            <SelectTrigger className="w-full h-11 rounded-xl text-base bg-background/50">
              <SelectValue placeholder="-- Chọn cấp độ --" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(ArticleLevel).map((lvl) => (
                <SelectItem key={lvl} value={lvl} className="text-sm sm:text-base">
                  {ARTICLE_LEVEL_LABELS[lvl]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Tiêu đề bài viết (Tiếng Việt) <span className="text-destructive">*</span>
          </label>
          <Input
            value={data.titleVi}
            onChange={(e) => onChange("titleVi", e.target.value)}
            placeholder="Ví dụ: Nghệ thuật Cà phê Việt: Nhấp từng ngụm chậm giữa thế giới vội vã"
            className="h-11 text-base rounded-xl font-medium"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Đường dẫn Slug (Tùy chọn)
          </label>
          <Input
            value={data.slug || ""}
            onChange={(e) => onChange("slug", e.target.value)}
            placeholder="Để trống hệ thống sẽ tự sinh từ tiêu đề tiếng Anh"
            className="h-11 text-sm md:text-base rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Thời lượng đọc ước tính (phút)
          </label>
          <div className="relative">
            <Input
              type="number"
              min={1}
              max={120}
              value={data.readTimeMinutes || ""}
              onChange={(e) => {
                const val = e.target.value === "" ? 0 : parseInt(e.target.value, 10);
                onChange("readTimeMinutes", isNaN(val) ? 0 : val);
              }}
              placeholder="3"
              className="h-11 text-base rounded-xl pr-14"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium pointer-events-none select-none">
              phút
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
          Tóm tắt nội dung bài đọc
        </label>
        <Textarea
          value={data.summary}
          onChange={(e) => onChange("summary", e.target.value)}
          placeholder="Mô tả ngắn gọn về nội dung và giá trị bài học mang lại cho người đọc..."
          rows={3}
          className="text-base rounded-xl resize-none leading-relaxed"
        />
      </div>

      <ArticlePublishStatusRow
        isPublished={data.isPublished}
        onChange={(checked) => onChange("isPublished", checked)}
      />
    </Card>
  );
}
