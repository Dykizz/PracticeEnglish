import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 space-y-4">
      <div className="p-4 rounded-full bg-muted text-muted-foreground">
        <FileQuestion className="h-12 w-12" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">404 - Không tìm thấy trang</h1>
      <p className="text-muted-foreground max-w-md">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã bị thay đổi đường dẫn.
      </p>
      <Link href="/dashboard">
        <Button>Về trang chủ</Button>
      </Link>
    </div>
  );
}
