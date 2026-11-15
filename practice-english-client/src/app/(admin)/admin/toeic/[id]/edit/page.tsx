"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ClipboardEdit, Loader2, RotateCcw } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import { toeicService } from "@/services/toeic-service";
import { ToeicExamMode } from "@/types/toeic";
import { mapExamDetailToUpsertRequest } from "../../components/builder/toeic-builder-utils";
import { ToeicExamBuilderForm } from "../../components/builder/ToeicExamBuilderForm";

export default function AdminEditToeicExamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const {
    data: examDetail,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-toeic-exam-detail", id],
    queryFn: () =>
      toeicService.getExam(id, {
        mode: ToeicExamMode.Practice,
        includeSolutions: true,
      }),
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-14">
      <AdminPageHeader
        backHref="/admin/toeic"
        backLabel="Quay lại danh sách đề thi TOEIC"
        title={
          examDetail
            ? `Chỉnh sửa: ${examDetail.title}`
            : "Chỉnh sửa bài thi TOEIC L&R"
        }
        icon={ClipboardEdit}
        description="Cập nhật thông tin đề thi, nhóm câu hỏi Part 1-7, transcript song ngữ và lời giải chi tiết."
      />

      {isPending ? (
        <div className="rounded-3xl border border-border/70 bg-card py-20 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="size-7 animate-spin text-primary" />
          <span className="text-sm font-medium">Đang tải dữ liệu đề thi...</span>
        </div>
      ) : isError || !examDetail ? (
        <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-10 text-center space-y-3">
          <AlertCircle className="size-7 text-destructive mx-auto" />
          <p className="text-sm font-semibold text-destructive">
            Không thể tải thông tin đề thi TOEIC.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Thử tải lại</span>
          </Button>
        </div>
      ) : (
        <ToeicExamBuilderForm
          key={examDetail.id}
          examId={examDetail.id}
          initialData={mapExamDetailToUpsertRequest(examDetail)}
          isStructureLocked={Boolean(examDetail.isStructureLocked)}
        />
      )}
    </div>
  );
}

