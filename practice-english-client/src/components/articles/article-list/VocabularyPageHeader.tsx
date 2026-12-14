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
    <div className="space-y-1.5 sm:space-y-2 border-b border-border/60 pb-3.5 sm:pb-5">
      <h1 className="text-xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="hidden sm:block text-muted-foreground text-sm leading-relaxed max-w-2xl font-normal">
        {description}
      </p>
      <p className="text-xs text-muted-foreground font-medium tabular-nums">
        <span>{totalArticles} bài học</span>
        <span className="mx-1.5">·</span>
        <span>{totalVocab} từ vựng</span>
        <span className="mx-1.5">·</span>
        <span>~{totalArticles > 0 ? avgReadTime : 0} phút/bài</span>
      </p>
    </div>
  );
}
