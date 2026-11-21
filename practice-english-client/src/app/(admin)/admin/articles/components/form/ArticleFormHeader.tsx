"use client";

import Link from "next/link";
import { Save, Loader2, ArrowLeft, Eye, FileJson, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ArticleFormHeaderProps {
  isEdit: boolean;
  isSubmitting: boolean;
  initialDataId?: string;
  initialTitleEn?: string;
  onCancel: () => void;
  onOpenImportJson?: () => void;
  onOpenGenerateAi?: () => void;
}

export function ArticleFormHeader({
  isEdit,
  isSubmitting,
  initialDataId,
  initialTitleEn,
  onCancel,
  onOpenImportJson,
  onOpenGenerateAi,
}: ArticleFormHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors font-medium mb-1"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay lại danh sách bài học</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {isEdit ? "Chỉnh sửa bài học" : "Thêm bài học mới"}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {isEdit
            ? `Đang chỉnh sửa bài: "${initialTitleEn}"`
            : "Soạn thảo bài học song ngữ thông minh, gán câu đối chiếu và từ vựng mục tiêu."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto self-start sm:self-center">
        {onOpenGenerateAi && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenGenerateAi}
            className="rounded-xl h-10 px-3.5 cursor-pointer text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-primary/40 bg-primary/5 hover:bg-primary/10 hover:border-primary text-primary transition-colors"
          >
            <Sparkles className="size-4" />
            <span>Tạo bằng AI</span>
          </Button>
        )}

        {onOpenImportJson && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenImportJson}
            className="rounded-xl h-10 px-3.5 cursor-pointer text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-dashed border-primary/40 hover:border-primary text-primary hover:bg-primary/5 transition-colors"
          >
            <FileJson className="size-4" />
            <span>Nhập JSON toàn bài</span>
          </Button>
        )}

        {isEdit && initialDataId && (
          <Button
            render={<Link href={`/admin/articles/${initialDataId}`} />}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl h-10 px-3.5 cursor-pointer text-xs sm:text-sm font-semibold flex items-center gap-1.5 hover:text-primary hover:border-primary/30"
          >
            <Eye className="size-4 text-muted-foreground" />
            <span>Xem chi tiết</span>
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="rounded-xl h-10 px-4 cursor-pointer text-xs sm:text-sm font-semibold"
        >
          Hủy
        </Button>

        <Button
          type="submit"
          disabled={isSubmitting}
          size="sm"
          className="rounded-xl h-10 px-5 cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center gap-2 shadow-xs text-xs sm:text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Đang lưu...</span>
            </>
          ) : (
            <>
              <Save className="size-4" />
              <span>{isEdit ? "Cập nhật bài học" : "Lưu bài học mới"}</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

