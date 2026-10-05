"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEssayDetail } from "@/hooks/useEssays";
import { EssayForm } from "../../components/EssayForm";

interface AdminEditEssayPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEditEssayPage({
  params,
}: AdminEditEssayPageProps) {
  const { id } = use(params);
  const { data: essay, isLoading } = useEssayDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải dữ liệu bài luận để chỉnh sửa...</p>
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy bài luận để chỉnh sửa.
        </p>
        <Link href="/admin/essays">
          <Button variant="outline" size="sm" className="gap-2 rounded-xl">
            <ArrowLeft className="size-4" />
            <span>Quay lại danh sách bài luận</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="space-y-2 border-b border-border/60 pb-5">
        <Link
          href={`/admin/essays/${essay.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay lại trang chi tiết bài luận</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <Pencil className="size-7 text-primary" />
          <span>Chỉnh sửa bài luận</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Cập nhật thông tin tiêu đề, đề bài, bài mẫu và toàn bộ cấu trúc câu của bài viết{" "}
          <strong className="text-foreground">&ldquo;{essay.title}&rdquo;</strong>.
        </p>
      </div>

      <EssayForm initialData={essay} isEdit={true} />
    </div>
  );
}
