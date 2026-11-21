"use client";

import Link from "next/link";
import Image from "next/image";
import { Mic, ArrowRight, Clock, Layers, Volume2 } from "lucide-react";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, countWords } from "@/lib/utils";

interface SpeakingPracticeCardProps {
  set: SpeakingPracticeDetailDto;
  topicName?: string | null;
  className?: string;
}

export function SpeakingPracticeCard({
  set,
  topicName,
  className,
}: SpeakingPracticeCardProps) {
  const displayTopic = topicName || set.topicName || "TOEIC Speaking";
  const sentenceCount = set.modelAnswer?.sections?.length || 0;
  const wordCount = countWords(
    set.modelAnswer?.sections?.map((s) => s.english).join(" ")
  );

  return (
    <Card
      className={cn(
        "group rounded-2xl border border-border/70 bg-card overflow-hidden shadow-2xs hover:shadow-md hover:border-border transition-all flex flex-col justify-between pt-0",
        className
      )}
    >
      <div>
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted border-b border-border/50">
          <Image
            src={set.imageUrl || "/images/speaking-demo.jpg"}
            alt={set.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-103"
            unoptimized
          />

          <div className="absolute top-2.5 left-2.5 pointer-events-none">
            <Badge
              variant="secondary"
              className="bg-background/90 backdrop-blur-md text-foreground text-xs font-semibold px-2.5 py-0.5 rounded-lg border border-border/50 shadow-2xs max-w-[170px] truncate"
            >
              {displayTopic}
            </Badge>
          </div>

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-md text-white text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-lg border border-white/10 shadow-2xs pointer-events-none">
            <Clock className="size-3 text-rose-400" />
            <span>
              {set.prepTimeTotal || 45}s / {set.speakTimeTotal || 30}s
            </span>
          </div>
        </div>

        <CardContent className="p-3.5 sm:p-4 space-y-2 sm:space-y-2.5">
          <Link
            href={`/speaking-practice/${set.id}`}
            className="group/title block"
          >
            <h3 className="font-bold text-sm sm:text-base text-foreground group-hover/title:text-primary transition-colors line-clamp-2 leading-snug min-h-0 sm:min-h-[2.75rem]">
              {set.title}
            </h3>
          </Link>

          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-0.5">
            <span className="inline-flex items-center gap-1 font-medium">
              <Layers className="size-3.5 text-primary" />
              <span>{sentenceCount} câu</span>
            </span>
            <span className="text-border">•</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Volume2 className="size-3.5 text-emerald-500" />
              <span>~{wordCount} từ</span>
            </span>
          </div>
        </CardContent>
      </div>

      <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 bg-muted/20 border-t border-border/50">
        <Button
          render={<Link href={`/speaking-practice/${set.id}`} />}
          variant="default"
          size="default"
          className="w-full h-9 sm:h-10 rounded-xl font-semibold text-xs sm:text-sm gap-2 transition-all shadow-xs cursor-pointer group-hover:shadow-sm"
        >
          <Mic className="size-4" />
          <span>Luyện tập ngay</span>
          <ArrowRight className="size-4 ml-auto transition-transform duration-300 group-hover:translate-x-1" />
        </Button>
      </div>
    </Card>
  );
}

export function SpeakingPracticeCardSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "rounded-2xl border border-border/70 overflow-hidden flex flex-col justify-between pt-0 shadow-2xs animate-pulse",
        className
      )}
    >
      <div>
        <Skeleton className="aspect-16/10 w-full rounded-none" />
        <div className="p-4 space-y-2.5">
          <Skeleton className="h-5 w-4/5 rounded-md" />
          <Skeleton className="h-5 w-3/5 rounded-md" />
          <div className="flex items-center gap-3 pt-1">
            <Skeleton className="h-4 w-16 rounded-md" />
            <Skeleton className="h-4 w-16 rounded-md" />
          </div>
        </div>
      </div>
      <div className="px-4 py-3 bg-muted/20 border-t border-border/50">
        <Skeleton className="h-9 sm:h-10 w-full rounded-xl" />
      </div>
    </Card>
  );
}
