"use client";

import { Layers, BookOpen, Users, FolderTree } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface DeckStatsProps {
  totalDecks: number;
  totalWords: number;
  totalLearners: number;
  categoriesCount: number;
  isLoading?: boolean;
}

export function DeckStats({
  totalDecks,
  totalWords,
  totalLearners,
  categoriesCount,
  isLoading = false,
}: DeckStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Bộ thẻ Hệ thống</p>
          <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums min-h-[32px] flex items-center">
            {isLoading ? (
              <Skeleton className="h-7 w-20 rounded-md" />
            ) : (
              <>
                {totalDecks} <span className="text-xs font-normal text-muted-foreground ml-1">gói học</span>
              </>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground hidden sm:block">Chuyên đề & luyện thi</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
          <Layers className="size-5 sm:size-6" />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Thẻ từ đã chuẩn hóa</p>
          <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums min-h-[32px] flex items-center">
            {isLoading ? (
              <Skeleton className="h-7 w-24 rounded-md" />
            ) : (
              totalWords.toLocaleString("vi-VN")
            )}
          </div>
          <p className="text-[11px] text-muted-foreground hidden sm:block">Phân bổ trong các bộ thẻ</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
          <BookOpen className="size-5 sm:size-6" />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Lượt học viên</p>
          <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums min-h-[32px] flex items-center">
            {isLoading ? (
              <Skeleton className="h-7 w-20 rounded-md" />
            ) : (
              totalLearners.toLocaleString("vi-VN")
            )}
          </div>
          <p className="text-[11px] text-muted-foreground hidden sm:block">Đang ôn tập qua Flashcard</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
          <Users className="size-5 sm:size-6" />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Chuyên đề đào tạo</p>
          <div className="text-2xl font-bold tracking-tight text-amber-500 tabular-nums min-h-[32px] flex items-center">
            {isLoading ? (
              <Skeleton className="h-7 w-20 rounded-md" />
            ) : (
              <>
                {categoriesCount} <span className="text-sm font-normal text-muted-foreground ml-1">danh mục</span>
              </>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground hidden sm:block">IELTS, TOEIC, Công sở, IT...</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
          <FolderTree className="size-5 sm:size-6" />
        </div>
      </div>
    </div>
  );
}

