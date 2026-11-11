"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useArticleDetail } from "@/hooks/useArticles";
import { ArticleForm } from "../../components/form/ArticleForm";

interface AdminEditArticlePageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEditArticlePage({
  params,
}: AdminEditArticlePageProps) {
  const { id } = use(params);
  const { data: detailDto, isPending: isLoading } = useArticleDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải thông tin biên tập...</p>
      </div>
    );
  }

  if (!detailDto) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-lg font-bold text-foreground">
          Không tìm thấy bài học
        </h2>
        <p className="text-sm text-muted-foreground">
          Bài học có ID &ldquo;{id}&rdquo; không tồn tại hoặc đã bị gỡ khỏi hệ thống.
        </p>
        <Button
          render={<Link href="/admin/articles" />}
          variant="outline"
          size="sm"
          className="gap-2 rounded-xl text-sm"
        >
          <ArrowLeft className="size-4" />
          <span>Quay lại danh sách bài học</span>
        </Button>
      </div>
    );
  }

  return <ArticleForm initialData={detailDto} isEdit={true} />;
}
