"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TopicDto } from "@/types/topic";
import { cn } from "@/lib/utils";

interface TopicFilterTabsProps {
  topics: TopicDto[];
  selectedTopic: string;
  onSelectTopic: (slug: string) => void;
  isLoading?: boolean;
  showCounts?: boolean;
  countKey?: "totalArticles" | "totalPicturePracticeSets" | "totalSpeakingPractices";
  className?: string;
}

export function TopicFilterTabs({
  topics,
  selectedTopic,
  onSelectTopic,
  isLoading = false,
  showCounts = false,
  countKey = "totalArticles",
  className,
}: TopicFilterTabsProps) {
  const getTopicCount = (t: TopicDto) => {
    if (countKey === "totalPicturePracticeSets") {
      return t.totalPicturePracticeSets || 0;
    }
    if (countKey === "totalSpeakingPractices") {
      return t.totalSpeakingPractices || 0;
    }
    return t.totalArticles || 0;
  };

  const totalAllCount = showCounts
    ? topics.reduce((acc, t) => acc + getTopicCount(t), 0)
    : null;

  return (
    <div
      className={cn(
        "border-b border-border/70 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      <Tabs
        value={selectedTopic}
        onValueChange={(val) => onSelectTopic(val as string)}
      >
        <TabsList variant="line" className="w-max gap-1">
          {/* Tab: Tất cả */}
          <TabsTrigger
            value="all"
            className="text-sm font-medium py-2 px-3 data-active:text-primary data-active:font-bold after:bg-primary cursor-pointer transition-colors"
          >
            <span>Tất cả</span>
            {showCounts && !isLoading && totalAllCount !== null && (
              <span
                className={cn(
                  "ml-1.5 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors",
                  selectedTopic === "all"
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {totalAllCount}
              </span>
            )}
          </TabsTrigger>

          {/* Các chủ đề */}
          {topics.map((topic) => {
            const count = getTopicCount(topic);
            const isSelected = selectedTopic === topic.slug;

            return (
              <TabsTrigger
                key={topic.id}
                value={topic.slug}
                className="text-sm font-medium py-2 px-3 data-active:text-primary data-active:font-bold after:bg-primary cursor-pointer transition-colors"
              >
                <span>{topic.name}</span>
                {showCounts && !isLoading && (
                  <span
                    className={cn(
                      "ml-1.5 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors",
                      isSelected
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
    </div>
  );
}
