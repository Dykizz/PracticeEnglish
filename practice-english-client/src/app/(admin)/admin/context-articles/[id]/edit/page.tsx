"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useContextArticleDetail } from "@/hooks/useContextArticles";
import { ContextArticleForm } from "../../components/ContextArticleForm";

interface AdminEditContextArticlePageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEditContextArticlePage({
  params,
}: AdminEditContextArticlePageProps) {
  const { id } = use(params);
  const { data: detailDto, isPending: isLoading } = useContextArticleDetail(id);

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
          Không tìm thấy bài đọc
        </h2>
        <p className="text-sm text-muted-foreground">
          Bài đọc có ID &ldquo;{id}&rdquo; không tồn tại hoặc đã bị gỡ khỏi hệ thống.
        </p>
        <Button
          render={<Link href="/admin/context-articles" />}
          variant="outline"
          size="sm"
          className="gap-2 rounded-xl text-sm"
        >
          <ArrowLeft className="size-4" />
          <span>Quay lại danh sách bài đọc</span>
        </Button>
      </div>
    );
  }

  return <ContextArticleForm initialData={detailDto} isEdit={true} />;
}
