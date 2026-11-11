import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ArticleType } from "@/types/article";

interface ArticleTypeBadgeProps {
  type?: ArticleType | string;
  className?: string;
}

const ARTICLE_TYPE_STYLES: Record<ArticleType, { label: string; className: string }> = {
  [ArticleType.Reading]: {
    label: "Bài đọc",
    className: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
  },
  [ArticleType.Essay]: {
    label: "Bài luận",
    className: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25",
  },
  [ArticleType.Email]: {
    label: "Email",
    className: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  },
};

export function ArticleTypeBadge({
  type = ArticleType.Reading,
  className,
}: ArticleTypeBadgeProps) {
  const config =
    ARTICLE_TYPE_STYLES[type as ArticleType] ?? ARTICLE_TYPE_STYLES[ArticleType.Reading];

  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-bold px-2.5 py-0.5 rounded-lg border",
        config.className,
        className
      )}
    >
      {config.label}
    </Badge>
  );
}

