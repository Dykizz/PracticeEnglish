import { Lightbulb, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";

export function PictureTipsCard() {
  return (
    <Card className="rounded-2xl border-border/70 bg-card p-5 space-y-3 shadow-2xs">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <Lightbulb className="size-4 text-amber-500" />
        <span>Bí quyết đạt điểm tối đa (Score 3/3)</span>
      </div>

      <div className="space-y-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-foreground">Đúng 2 từ khóa:</strong> Bắt buộc dùng cả 2 từ khóa. Bạn có thể tự do chia thì động từ (V-ing, V-ed) hoặc chia số nhiều của danh từ.
          </span>
        </div>

        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-foreground">Đúng 1 câu hoàn chỉnh:</strong> Chỉ viết đúng một câu (chứa đầy đủ chủ ngữ và vị ngữ chính), tránh viết rời rạc thành 2 câu.
          </span>
        </div>

        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-foreground">Bám sát tranh:</strong> Miêu tả hành động hoặc trạng thái trọng tâm của nhân vật/sự vật trong ảnh một cách tự nhiên.
          </span>
        </div>
      </div>
    </Card>
  );
}
