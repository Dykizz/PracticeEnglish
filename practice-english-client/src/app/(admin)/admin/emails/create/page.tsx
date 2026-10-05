"use client";

import Link from "next/link";
import { ArrowLeft, MailPlus } from "lucide-react";
import { EmailForm } from "../components/EmailForm";

export default function AdminCreateEmailPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="space-y-2 border-b border-border/60 pb-5">
        <Link
          href="/admin/emails"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay lại danh sách bài luyện email</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <MailPlus className="size-7 text-primary" />
          <span>Thêm bài luyện email mới</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Soạn thảo thông tin thư đến, các yêu cầu phản hồi, bài phản hồi mẫu song ngữ và hệ thống câu luyện dịch 2 chiều kèm gợi ý.
        </p>
      </div>

      <EmailForm isEdit={false} />
    </div>
  );
}
