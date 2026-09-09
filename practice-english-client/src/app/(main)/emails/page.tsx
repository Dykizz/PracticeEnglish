"use client";

import { useEffect, useState } from "react";
import { Search, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EmailCard, EmailCardSkeleton } from "@/components/emails/EmailCard";
import { EmailPagination } from "@/components/emails/EmailPagination";
import { useEmailPractices } from "@/hooks/useEmailPractices";

export default function EmailPracticesPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPageNumber(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: emailData, isPending: emailsLoading } = useEmailPractices({
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: 6,
  });

  const emails = emailData?.items ?? [];
  const totalPages = emailData?.totalPages ?? 1;
  const totalItems = emailData?.totalItems ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Tiêu đề & Giới thiệu */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Luyện viết Email công sở
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-3xl font-normal">
          Thực hành phản hồi email thương mại theo từng câu chuẩn format TOEIC Writing Part 2. Rèn luyện văn phong chuyên nghiệp, lịch sự và từ vựng Business English chuẩn mực.
        </p>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm theo tiêu đề, người gửi, chủ đề..."
            className="pl-10 h-11 text-sm rounded-xl bg-background border-border/80 focus-visible:ring-primary/20"
          />
        </div>
      </div>

      {/* Danh sách bài luyện email */}
      {emailsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <EmailCardSkeleton key={index} />
          ))}
        </div>
      ) : emails.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {emails.map((email) => (
              <EmailCard key={email.id} email={email} />
            ))}
          </div>

          <EmailPagination
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      ) : (
        <div className="py-16 text-center space-y-4 rounded-2xl border border-dashed border-border/80 bg-muted/20">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Mail className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-lg text-foreground">Không tìm thấy bài luyện email</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Không có bài viết nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm hiện tại.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
