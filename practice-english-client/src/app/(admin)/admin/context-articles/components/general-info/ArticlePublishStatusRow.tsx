"use client";

import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface ArticlePublishStatusRowProps {
  isPublished: boolean;
  onChange: (checked: boolean) => void;
}

export function ArticlePublishStatusRow({
  isPublished,
  onChange,
}: ArticlePublishStatusRowProps) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/30 transition-colors">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-semibold text-foreground/90">
            Trạng thái bài đọc
          </span>
          <Badge
            variant="outline"
            className={cn(
              "text-xs font-semibold px-2.5 py-0.5 rounded-md",
              isPublished
                ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                : "border-muted-foreground/30 text-muted-foreground bg-muted/30"
            )}
          >
            {isPublished ? "Công khai" : "Bản nháp"}
          </Badge>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {isPublished
            ? "Bài đọc sẽ hiển thị công khai để học viên có thể học và làm bài tập."
            : "Bài đọc được lưu dưới dạng bản nháp, chỉ quản trị viên mới nhìn thấy."}
        </p>
      </div>

      <Switch checked={isPublished} onCheckedChange={onChange} />
    </div>
  );
}

