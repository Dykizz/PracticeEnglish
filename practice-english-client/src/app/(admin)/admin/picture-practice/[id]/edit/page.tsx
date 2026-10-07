"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePicturePracticeDetail } from "@/hooks/usePicturePractice";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PicturePracticeForm } from "../../components/PicturePracticeForm";

interface AdminEditPicturePracticePageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEditPicturePracticePage({
  params,
}: AdminEditPicturePracticePageProps) {
  const { id } = use(params);
  const { data: set, isLoading } = usePicturePracticeDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải dữ liệu bộ đề tranh để chỉnh sửa...
        </p>
      </div>
    );
  }

  if (!set) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy bộ đề miêu tả tranh để chỉnh sửa.
        </p>
        <Link href="/admin/picture-practice">
          <Button variant="outline" size="sm" className="gap-2 rounded-xl">
            <ArrowLeft className="size-4" />
            <span>Quay lại danh sách bộ đề tranh</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref={`/admin/picture-practice/${set.id}`}
        backLabel="Quay lại trang chi tiết bộ đề tranh"
        title="Chỉnh sửa bộ đề miêu tả tranh"
        icon={Pencil}
        description={
          <>
            Cập nhật thông tin tiêu đề, chủ đề và toàn bộ các câu hỏi tranh của bộ đề{" "}
            <strong className="text-foreground">&ldquo;{set.title}&rdquo;</strong>.
          </>
        }
      />

      <PicturePracticeForm initialData={set} isEdit={true} />
    </div>
  );
}
