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
  countKey?: "totalEssays" | "totalPicturePracticeSets";
  className?: string;
}

export function TopicFilterTabs({
  topics,
  selectedTopic,
  onSelectTopic,
  isLoading = false,
  showCounts = false,
  countKey = "totalEssays",
  className,
}: TopicFilterTabsProps) {
  const getTopicCount = (t: TopicDto) =>
    countKey === "totalPicturePracticeSets"
      ? t.totalPicturePracticeSets || 0
      : t.totalEssays || 0;

  const totalAllCount = showCounts
    ? topics.reduce((acc, t) => acc + getTopicCount(t), 0)
    : null;

  return (
    <div
      className={cn(
        "border-b border-border/60 overflow-x-auto pb-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      <Tabs
        value={selectedTopic}
        onValueChange={(val) => onSelectTopic(val as string)}
      >
        <TabsList variant="line" className="w-max gap-1">
          <TabsTrigger
            value="all"
            className="text-sm md:text-base font-medium py-2"
          >
            <span>Tất cả</span>
            {showCounts && !isLoading && totalAllCount !== null && (
              <span className="ml-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                {totalAllCount}
              </span>
            )}
          </TabsTrigger>

          {topics.map((topic) => {
            const count = getTopicCount(topic);

            return (
              <TabsTrigger
                key={topic.id}
                value={topic.slug}
                className="text-sm md:text-base font-medium py-2"
              >
                <span>{topic.name}</span>
                {showCounts && !isLoading && (
                  <span className="ml-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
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
