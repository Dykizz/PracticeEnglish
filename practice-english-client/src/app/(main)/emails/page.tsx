"use client";

import { Mail } from "lucide-react";
import { EmailCard, EmailCardSkeleton } from "@/components/emails/EmailCard";
import { PaginationControl } from "@/components/common/PaginationControl";
import { SearchInput } from "@/components/common/SearchInput";
import { EmptyState } from "@/components/common/EmptyState";
import { useEmailPractices } from "@/hooks/useEmailPractices";
import { useDebouncedSearch } from "@/hooks/use-debounce";

export default function EmailPracticesPage() {
  const { search, setSearch, debouncedSearch, pageNumber, setPageNumber } =
    useDebouncedSearch("", 300);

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
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Luyện viết Email công sở
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-3xl font-normal">
          Thực hành phản hồi email thương mại theo từng câu chuẩn format TOEIC Writing Part 2. Rèn luyện văn phong chuyên nghiệp, lịch sự và từ vựng Business English chuẩn mực.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm kiếm theo tiêu đề, người gửi, chủ đề..."
        />
      </div>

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

          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            itemName="bài luyện email"
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      ) : (
        <EmptyState
          icon={Mail}
          title="Không tìm thấy bài luyện email"
          description="Không có bài viết nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm hiện tại."
        />
      )}
    </div>
  );
}
