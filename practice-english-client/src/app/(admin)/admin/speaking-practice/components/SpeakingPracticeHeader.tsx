import Link from "next/link";
import { Mic, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SpeakingPracticeHeaderProps {
  className?: string;
}

export function SpeakingPracticeHeader({ className }: SpeakingPracticeHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
        className
      )}
    >
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <Mic className="size-7 text-primary" />
          <span>Quản lý Luyện nói TOEIC (Part 2)</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
          Tạo và quản lý ngân hàng đề thi miêu tả tranh TOEIC Speaking Part 2, cấu
          hình bài mẫu chi tiết và phát âm Kokoro TTS.
        </p>
      </div>

      <Link href="/admin/speaking-practice/create" className="w-full sm:w-auto shrink-0">
        <Button
          size="sm"
          className="w-full sm:w-auto shadow-xs rounded-xl h-9.5 sm:h-10 px-4 cursor-pointer gap-2 text-xs sm:text-sm font-semibold"
        >
          <Plus className="size-4" />
          <span>Thêm đề bài mới</span>
        </Button>
      </Link>
    </div>
  );
}
