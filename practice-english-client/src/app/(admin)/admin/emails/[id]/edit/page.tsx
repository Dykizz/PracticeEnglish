"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEmailPracticeDetail } from "@/hooks/useEmailPractices";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmailForm } from "../../components/EmailForm";

interface AdminEditEmailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEditEmailPage({
  params,
}: AdminEditEmailPageProps) {
  const { id } = use(params);
  const { data: email, isLoading } = useEmailPracticeDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải dữ liệu bài luyện viết email để chỉnh sửa...</p>
      </div>
    );
  }

  if (!email) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy bài luyện viết email để chỉnh sửa.
        </p>
        <Link href="/admin/emails">
          <Button variant="outline" size="sm" className="gap-2 rounded-xl">
            <ArrowLeft className="size-4" />
            <span>Quay lại danh sách bài luyện email</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref={`/admin/emails/${email.id}`}
        backLabel="Quay lại trang chi tiết bài luyện email"
        title="Chỉnh sửa bài luyện viết email"
        icon={Pencil}
        description={
          <>
            Cập nhật thông tin thư, yêu cầu phản hồi, bài mẫu và toàn bộ cấu trúc câu của bài viết{" "}
            <strong className="text-foreground">&ldquo;{email.title}&rdquo;</strong>.
          </>
        }
      />

      <EmailForm initialData={email} isEdit={true} />
    </div>
  );
}
