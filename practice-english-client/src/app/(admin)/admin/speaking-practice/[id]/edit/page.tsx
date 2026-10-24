"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeakingPracticeDetail } from "@/hooks/useSpeakingPractice";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SpeakingPracticeForm } from "../../components/SpeakingPracticeForm";

interface AdminEditSpeakingPracticePageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEditSpeakingPracticePage({
  params,
}: AdminEditSpeakingPracticePageProps) {
  const { id } = use(params);
  const { data: set, isLoading } = useSpeakingPracticeDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải dữ liệu bài thi luyện nói để chỉnh sửa...
        </p>
      </div>
    );
  }

  if (!set) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy đề thi luyện nói để chỉnh sửa.
        </p>
        <Link href="/admin/speaking-practice">
          <Button variant="outline" size="sm" className="gap-2 rounded-xl">
            <ArrowLeft className="size-4" />
            <span>Quay lại danh sách đề thi</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref={`/admin/speaking-practice/${set.id}`}
        backLabel="Quay lại trang chi tiết đề thi"
        title="Chỉnh sửa đề thi Luyện nói"
        icon={Pencil}
        description={
          <>
            Cập nhật thông tin hình ảnh, từ khóa gợi ý và 5 câu mẫu chuẩn TOEIC Part 2 cho bài thi{" "}
            <strong className="text-foreground">&ldquo;{set.title}&rdquo;</strong>.
          </>
        }
      />

      <SpeakingPracticeForm initialData={set} isEdit={true} />
    </div>
  );
}
