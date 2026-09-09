import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmailDetailErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function EmailDetailError({
  title = "Không tìm thấy bài luyện email",
  message = "Bài luyện email không tồn tại hoặc đã bị xóa. Vui lòng kiểm tra lại đường dẫn.",
  onRetry,
}: EmailDetailErrorProps) {
  return (
    <div className="max-w-xl mx-auto py-16 text-center space-y-5">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive shadow-xs">
        <AlertCircle className="size-7" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-md mx-auto">
          {message}
        </p>
      </div>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Button render={<Link href="/emails" />} variant="outline" className="rounded-xl">
          <ArrowLeft className="size-4 mr-2" />
          Quay lại danh sách
        </Button>
        {onRetry && (
          <Button onClick={onRetry} variant="default" className="rounded-xl">
            Thử lại
          </Button>
        )}
      </div>
    </div>
  );
}
