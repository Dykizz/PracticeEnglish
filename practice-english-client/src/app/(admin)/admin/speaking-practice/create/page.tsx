"use client";

import { Mic } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SpeakingPracticeForm } from "../components/SpeakingPracticeForm";

export default function AdminCreateSpeakingPracticePage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref="/admin/speaking-practice"
        backLabel="Quay lại danh sách bài luyện nói"
        title="Thêm đề thi Luyện nói mới (Part 2)"
        icon={Mic}
        description="Soạn thảo đề thi miêu tả tranh TOEIC Part 2, tải ảnh đề bài, gợi ý từ khóa 45s và thiết lập bài mẫu 5 câu kèm ngữ âm."
      />

      <SpeakingPracticeForm isEdit={false} />
    </div>
  );
}
