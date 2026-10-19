import Link from "next/link";
import { ArrowLeft, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DetailErrorStateProps {
  title?: string;
  message?: string;
  backHref: string;
  backLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function DetailErrorState({
  title = "Không tìm thấy nội dung bài học",
  message = "Bài học không tồn tại hoặc đã bị xóa. Vui lòng kiểm tra lại đường dẫn.",
  backHref,
  backLabel = "Quay lại danh sách",
  onRetry,
  className,
}: DetailErrorStateProps) {
  return (
    <div className={cn("max-w-lg mx-auto py-12 sm:py-16 px-4 animate-in fade-in-50 zoom-in-95 duration-200", className)}>
      <div className="bg-card border border-border/80 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-lg">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive border border-destructive/20 shadow-xs">
          <AlertCircle className="size-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto">
            {message}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <Button
            render={<Link href={backHref} />}
            variant="outline"
            className="w-full sm:w-auto rounded-xl gap-2 cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            <span>{backLabel}</span>
          </Button>

          {onRetry && (
            <Button
              onClick={onRetry}
              variant="default"
              className="w-full sm:w-auto rounded-xl gap-2 cursor-pointer shadow-xs"
            >
              <RotateCcw className="size-4" />
              <span>Thử lại</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
