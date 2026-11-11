"use client";

import { useState, useMemo } from "react";
import { Eye, Code2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTopics } from "@/hooks/useTopics";
import {
  ArticleLevel,
  ARTICLE_LEVEL_LABELS,
  ArticleType,
  ARTICLE_TYPE_OPTIONS,
} from "@/types/article";

export interface ArticleGeneralInfoState {
  topicId: string;
  topicName: string;
  type: ArticleType;
  slug?: string;
  titleEn: string;
  titleVi: string;
  level: ArticleLevel;
  readTimeMinutes: number;
  promptHtml?: string;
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

function renderPromptPreview(content: string): string {
  if (!content) return "";
  let html = content.trim();
  if (!html.startsWith("<")) {
    html = html
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n\n/g, "</p><p>")
      .replace(/\n/g, "<br/>");
    html = `<p>${html}</p>`;
  }
  return html;
}

export function ArticleGeneralInfoStep({
  data,
  onChange,
}: ArticleGeneralInfoStepProps) {
  const [isReviewingPrompt, setIsReviewingPrompt] = useState(false);
  const { data: topics = [] } = useTopics();

  const articleTypeItems = useMemo(() => {
    const map: Record<string, string> = {};
    ARTICLE_TYPE_OPTIONS.forEach((opt) => { map[opt.value] = opt.label; });
    return map;
  }, []);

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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-1.5 md:col-span-1">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Phân loại bài học
          </label>
          <Select
            items={articleTypeItems}
            value={data.type}
            onValueChange={(val) => val && onChange("type", val as ArticleType)}
          >
            <SelectTrigger className="w-full h-11 rounded-xl text-base bg-background/50">
              <SelectValue placeholder="-- Chọn loại bài --" />
            </SelectTrigger>
            <SelectContent>
              {ARTICLE_TYPE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="text-sm sm:text-base">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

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
            id="article-title-en"
            value={data.titleEn}
            onChange={(e) => onChange("titleEn", e.target.value)}
            placeholder="Ví dụ: The Art of Vietnamese Coffee: Slow Sips in a Fast World"
            className="h-11 text-base rounded-xl font-medium"
            maxLength={255}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5 md:col-span-1">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Cấp độ bài đọc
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
            id="article-title-vi"
            value={data.titleVi}
            onChange={(e) => onChange("titleVi", e.target.value)}
            placeholder="Ví dụ: Nghệ thuật Cà phê Việt: Nhấp từng ngụm chậm giữa thế giới vội vã"
            className="h-11 text-base rounded-xl font-medium"
            maxLength={255}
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
            maxLength={255}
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
        <div className="flex items-center justify-between gap-2">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
            Đề bài / Bối cảnh bài viết (Hỗ trợ HTML/Markdown)
          </label>
          <Button
            type="button"
            variant={isReviewingPrompt ? "secondary" : "outline"}
            size="sm"
            onClick={() => setIsReviewingPrompt(!isReviewingPrompt)}
            className="h-7 px-2.5 text-xs rounded-lg gap-1.5 font-medium cursor-pointer transition-colors"
          >
            {isReviewingPrompt ? (
              <>
                <Code2 className="size-3.5 text-primary" />
                <span>Soạn thảo (Code)</span>
              </>
            ) : (
              <>
                <Eye className="size-3.5 text-muted-foreground" />
                <span>Xem trước (Review)</span>
              </>
            )}
          </Button>
        </div>

        {isReviewingPrompt ? (
          <div className="rounded-xl border border-border/80 bg-muted/20 p-4 min-h-[92px] text-sm sm:text-base leading-relaxed text-foreground select-text shadow-2xs">
            {data.promptHtml?.trim() ? (
              <div
                dangerouslySetInnerHTML={{ __html: renderPromptPreview(data.promptHtml) }}
                className="space-y-2 [&_p]:leading-relaxed [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline"
              />
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground italic">
                Chưa có nội dung đề bài để xem trước.
              </p>
            )}
          </div>
        ) : (
          <Textarea
            value={data.promptHtml || ""}
            onChange={(e) => onChange("promptHtml", e.target.value)}
            placeholder="Ví dụ đề bài luận IELTS Writing Task 2, hoặc bối cảnh email khách hàng cần phản hồi..."
            rows={3}
            className="text-base rounded-xl resize-y leading-relaxed font-mono text-sm min-h-[86px]"
          />
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
          Tóm tắt nội dung bài đọc
        </label>
        <Textarea
          value={data.summary}
          onChange={(e) => onChange("summary", e.target.value)}
          placeholder="Mô tả ngắn gọn về nội dung và giá trị bài học mang lại cho người đọc..."
          rows={2}
          className="text-base rounded-xl resize-none leading-relaxed"
          maxLength={1000}
        />
      </div>

      <ArticlePublishStatusRow
        isPublished={data.isPublished}
        onChange={(checked) => onChange("isPublished", checked)}
      />
    </Card>
  );
}

function ArticlePublishStatusRow({
  isPublished,
  onChange,
}: {
  isPublished: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/30 transition-colors">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-semibold text-foreground/90">
            Trạng thái bài đọc
          </span>
          <Badge
            variant="outline"
            className={cn(
              "text-xs font-semibold px-2.5 py-0.5 rounded-md",
              isPublished
                ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                : "border-muted-foreground/30 text-muted-foreground bg-muted/30"
            )}
          >
            {isPublished ? "Công khai" : "Bản nháp"}
          </Badge>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {isPublished
            ? "Bài đọc sẽ hiển thị công khai để học viên có thể học và làm bài tập."
            : "Bài đọc được lưu dưới dạng bản nháp, chỉ quản trị viên mới nhìn thấy."}
        </p>
      </div>

      <Switch checked={isPublished} onCheckedChange={onChange} />
    </div>
  );
}
