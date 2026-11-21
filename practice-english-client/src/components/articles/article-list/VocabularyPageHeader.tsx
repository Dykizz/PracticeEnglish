import { BookOpen, Sparkles, Clock } from "lucide-react";

interface VocabularyPageHeaderProps {
  title?: string;
  description?: string;
  totalArticles: number;
  totalVocab: number;
  avgReadTime?: number;
}

export function VocabularyPageHeader({
  title = "Kho Bài Học & Luyện Viết Song Ngữ",
  description = "Luyện đọc hiểu song ngữ Anh - Việt, viết luận học thuật và phản hồi email công sở kết hợp tra cứu từ vựng và audio chuẩn bản xứ.",
  totalArticles,
  totalVocab,
  avgReadTime = 0,
}: VocabularyPageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5 border-b border-border/60 pb-4 sm:pb-6">
      <div className="space-y-1.5 sm:space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl font-heading font-extrabold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="hidden sm:block text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl font-normal">
          {description}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap shrink-0">
        <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-1.5 sm:gap-2">
          <BookOpen className="size-3.5 sm:size-4 text-primary shrink-0" />
          <div className="text-xs whitespace-nowrap">
            <span className="font-bold text-foreground">{totalArticles}</span>{" "}
            <span className="text-muted-foreground">bài học</span>
          </div>
        </div>
        <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-1.5 sm:gap-2">
          <Sparkles className="size-3.5 sm:size-4 text-amber-500 shrink-0" />
          <div className="text-xs whitespace-nowrap">
            <span className="font-bold text-foreground">{totalVocab}</span>{" "}
            <span className="text-muted-foreground">từ vựng</span>
          </div>
        </div>
        <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-1.5 sm:gap-2">
          <Clock className="size-3.5 sm:size-4 text-sky-500 shrink-0" />
          <div className="text-xs whitespace-nowrap">
            <span className="font-bold text-foreground">
              {totalArticles > 0 ? `~${avgReadTime}` : "0"}
            </span>{" "}
            <span className="text-muted-foreground">phút/bài</span>
          </div>
        </div>
      </div>
    </div>
  );
}

