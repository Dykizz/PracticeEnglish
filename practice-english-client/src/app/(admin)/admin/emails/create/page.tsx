"use client";

import { MailPlus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmailForm } from "../components/EmailForm";

export default function AdminCreateEmailPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref="/admin/emails"
        backLabel="Quay lại danh sách bài luyện email"
        title="Thêm bài luyện email mới"
        icon={MailPlus}
        description="Soạn thảo thông tin thư đến, các yêu cầu phản hồi, bài phản hồi mẫu song ngữ và hệ thống câu luyện dịch 2 chiều kèm gợi ý."
      />

      <EmailForm isEdit={false} />
    </div>
  );
}
