"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface VocabularyTopicTabsProps {
  topics: string[];
  topicStats: Record<string, number>;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  totalArticles: number;
}

export function VocabularyTopicTabs({
  topics,
  topicStats,
  selectedTopic,
  onSelectTopic,
  totalArticles,
}: VocabularyTopicTabsProps) {
  return (
    <div className="border-b border-border/70 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <Tabs
        value={selectedTopic}
        onValueChange={(val) => onSelectTopic(val as string)}
      >
        <TabsList variant="line" className="w-max gap-1">
          <TabsTrigger
            value="all"
            className="text-xs sm:text-sm font-medium py-2 px-3 data-active:text-primary data-active:font-bold after:bg-primary cursor-pointer transition-colors"
          >
            <span>Tất cả chủ đề</span>
            <span
              className={cn(
                "ml-1.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold transition-colors",
                selectedTopic === "all"
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {totalArticles}
            </span>
          </TabsTrigger>

          {topics.map((topic) => (
            <TabsTrigger
              key={topic}
              value={topic}
              className="text-xs sm:text-sm font-medium py-2 px-3 data-active:text-primary data-active:font-bold after:bg-primary cursor-pointer transition-colors"
            >
              <span>{topic}</span>
              <span
                className={cn(
                  "ml-1.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold transition-colors",
                  selectedTopic === topic
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {topicStats[topic] || 0}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

