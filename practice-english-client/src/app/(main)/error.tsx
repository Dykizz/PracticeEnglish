"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Layout/Page Error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 space-y-4">
      <div className="p-3 rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h2 className="text-xl font-bold">Đã có lỗi xảy ra!</h2>
      <p className="text-sm text-muted-foreground max-w-md">
        Không thể hiển thị nội dung do xảy ra sự cố ngoài ý muốn.
      </p>
      <Button onClick={() => reset()} variant="outline">
        Thử lại
      </Button>
    </div>
  );
}
