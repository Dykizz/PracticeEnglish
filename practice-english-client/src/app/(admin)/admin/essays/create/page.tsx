"use client";

import { BookPlus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EssayForm } from "../components/EssayForm";

export default function AdminCreateEssayPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref="/admin/essays"
        backLabel="Quay lại danh sách bài luận"
        title="Thêm bài luận mới"
        icon={BookPlus}
        description="Soạn thảo đề bài, toàn văn bài mẫu và hệ thống câu luyện dịch 2 chiều kèm gợi ý."
      />

      <EssayForm isEdit={false} />
    </div>
  );
}
