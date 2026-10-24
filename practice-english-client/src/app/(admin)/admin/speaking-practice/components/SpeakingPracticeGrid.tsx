import Link from "next/link";
import { Mic, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { AdminSpeakingPracticeCard } from "./AdminSpeakingPracticeCard";
import { cn } from "@/lib/utils";

interface SpeakingPracticeGridProps {
  sets: SpeakingPracticeDetailDto[];
  onDelete: (set: SpeakingPracticeDetailDto) => void;
  className?: string;
}

export function SpeakingPracticeGrid({
  sets,
  onDelete,
  className,
}: SpeakingPracticeGridProps) {
  if (sets.length === 0) {
    return (
      <Card
        className={cn(
          "rounded-2xl border-dashed border-border/80 p-12 text-center space-y-3",
          className
        )}
      >
        <div className="size-12 rounded-2xl bg-muted/60 text-muted-foreground flex items-center justify-center mx-auto">
          <Mic className="size-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground">
            Chưa có bài luyện nói nào
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Bắt đầu tạo bộ đề miêu tả tranh TOEIC Speaking đầu tiên với đầy đủ bài
            mẫu và ngữ âm.
          </p>
        </div>
        <Link href="/admin/speaking-practice/create">
          <Button className="rounded-xl gap-2 text-xs font-semibold cursor-pointer">
            <Plus className="size-3.5" /> Thêm bài thi ngay
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5",
        className
      )}
    >
      {sets.map((set) => (
        <AdminSpeakingPracticeCard key={set.id} set={set} onDelete={onDelete} />
      ))}
    </div>
  );
}
