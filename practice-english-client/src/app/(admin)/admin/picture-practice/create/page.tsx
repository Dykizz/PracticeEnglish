"use client";

import { ImagePlus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PicturePracticeForm } from "../components/PicturePracticeForm";

export default function AdminCreatePicturePracticePage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref="/admin/picture-practice"
        backLabel="Quay lại danh sách bộ đề tranh"
        title="Thêm bộ đề tranh mới"
        icon={ImagePlus}
        description="Soạn thảo thông tin chủ đề, bộ 5 câu hỏi tranh với từ khóa bắt buộc và các câu trả lời mẫu chuẩn."
      />

      <PicturePracticeForm isEdit={false} />
    </div>
  );
}
