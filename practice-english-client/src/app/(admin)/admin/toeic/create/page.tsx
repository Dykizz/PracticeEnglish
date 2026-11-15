"use client";

import { ClipboardPlus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ToeicExamSource, UpsertToeicExamRequest } from "@/types/toeic-dto";
import { DEFAULT_TOEIC_DURATION_MINUTES } from "../components/builder/toeic-builder-utils";
import { ToeicExamBuilderForm } from "../components/builder/ToeicExamBuilderForm";

const INITIAL_EXAM_DATA: UpsertToeicExamRequest = {
  slug: "",
  title: "",
  description: "",
  source: ToeicExamSource.ETS,
  year: new Date().getFullYear(),
  durationMinutes: DEFAULT_TOEIC_DURATION_MINUTES,
  audioUrl: null,
  isPublished: true,
  groups: [],
};

export default function AdminCreateToeicExamPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-14">
      <AdminPageHeader
        backHref="/admin/toeic"
        backLabel="Quay lại danh sách đề thi TOEIC"
        title="Tạo bài thi TOEIC L&R mới"
        icon={ClipboardPlus}
        description="Thiết kế đề thi TOEIC Listening & Reading hoàn chỉnh từ Part 1 đến Part 7 với audio, transcript song ngữ, đoạn văn và đáp án giải thích."
      />

      <ToeicExamBuilderForm initialData={INITIAL_EXAM_DATA} />
    </div>
  );
}

