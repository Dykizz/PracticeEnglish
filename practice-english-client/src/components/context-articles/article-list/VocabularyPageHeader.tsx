import { BookOpen, Sparkles, Clock } from "lucide-react";

interface VocabularyPageHeaderProps {
  totalArticles: number;
  totalVocab: number;
  avgReadTime?: number;
}

export function VocabularyPageHeader({
  totalArticles,
  totalVocab,
  avgReadTime = 0,
}: VocabularyPageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-border/60 pb-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-foreground">
          Bài đọc ngữ cảnh song ngữ
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl font-normal">
          Luyện đọc hiểu song ngữ Anh - Việt, tra cứu từ vựng tự nhiên theo ngữ cảnh bài học và luyện nghe phát âm chuẩn bản xứ.
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap shrink-0">
        <div className="px-3.5 py-2 rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          <div className="text-xs">
            <span className="font-bold text-foreground">{totalArticles}</span> <span className="text-muted-foreground">bài đọc</span>
          </div>
        </div>
        <div className="px-3.5 py-2 rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-2">
          <Sparkles className="size-4 text-amber-500" />
          <div className="text-xs">
            <span className="font-bold text-foreground">{totalVocab}</span> <span className="text-muted-foreground">từ mục tiêu</span>
          </div>
        </div>
        <div className="px-3.5 py-2 rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-2">
          <Clock className="size-4 text-sky-500" />
          <div className="text-xs">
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

