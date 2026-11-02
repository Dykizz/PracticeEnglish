import { useMemo } from "react";
import { BookMarked, BookmarkCheck, ListOrdered, Clock } from "lucide-react";
import { ContextArticleSummaryDto, ContextArticleStatsDto } from "@/types/context-article";
import { StatCard } from "@/components/admin/StatCard";

interface ArticleStatsProps {
  articles?: ContextArticleSummaryDto[];
  stats?: ContextArticleStatsDto;
  isLoading?: boolean;
}

export function ArticleStats({ articles = [], stats, isLoading = false }: ArticleStatsProps) {
  const statItems = useMemo(() => {
    if (stats) {
      return [
        {
          title: "Tổng bài đọc",
          value: stats.totalArticles,
          desc: "Bài đọc ngữ cảnh trong kho",
          icon: BookMarked,
          color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
        },
        {
          title: "Từ vựng mục tiêu",
          value: stats.totalVocabularies,
          desc: "Từ & cụm từ gán ngữ cảnh",
          icon: BookmarkCheck,
          color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
        {
          title: "Câu song ngữ phụ đề",
          value: stats.totalSentences,
          desc: "Cặp câu đối chiếu En - Vi",
          icon: ListOrdered,
          color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
          title: "Thời lượng đọc TB",
          value: `${stats.averageReadTimeMinutes} phút`,
          desc: "Thời gian tiếp thu mỗi bài",
          icon: Clock,
          color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
        },
      ];
    }

    const totalArticles = articles.length;
    let totalVocab = 0;
    let totalSentences = 0;
    let totalReadMinutes = 0;

    articles.forEach((a) => {
      totalVocab += a.totalVocabularies || 0;
      totalSentences += a.totalSentences || 0;
      totalReadMinutes += a.readTimeMinutes || 3;
    });

    const avgMinutes = totalArticles > 0 ? (totalReadMinutes / totalArticles).toFixed(1) : "0";

    return [
      {
        title: "Tổng bài đọc",
        value: totalArticles,
        desc: "Bài đọc ngữ cảnh trong kho",
        icon: BookMarked,
        color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
      },
      {
        title: "Từ vựng mục tiêu",
        value: totalVocab,
        desc: "Từ & cụm từ gán ngữ cảnh",
        icon: BookmarkCheck,
        color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      },
      {
        title: "Câu song ngữ phụ đề",
        value: totalSentences,
        desc: "Cặp câu đối chiếu En - Vi",
        icon: ListOrdered,
        color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "Thời lượng đọc TB",
        value: `${avgMinutes} phút`,
        desc: "Thời gian tiếp thu mỗi bài",
        icon: Clock,
        color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
      },
    ];
  }, [articles, stats]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {statItems.map((stat, i) => (
        <StatCard
          key={i}
          title={stat.title}
          value={stat.value}
          desc={stat.desc}
          icon={stat.icon}
          color={stat.color}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}
