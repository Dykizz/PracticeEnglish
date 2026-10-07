"use client";

import { useState, use } from "react";
import { FileText, Sparkles } from "lucide-react";
import { useEmailPracticeDetail } from "@/hooks/useEmailPractices";
import { EmailHeader } from "@/components/emails/EmailHeader";
import { EmailOriginalReader } from "@/components/emails/EmailOriginalReader";
import { EmailSentenceBreakdown } from "@/components/emails/EmailSentenceBreakdown";
import { EmailInsightSidebar } from "@/components/emails/EmailInsightSidebar";
import { DetailSkeleton } from "@/components/common/DetailSkeleton";
import { DetailErrorState } from "@/components/common/DetailErrorState";
import { cn } from "@/lib/utils";

type MainTab = "original" | "study";

export default function EmailDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: email, isLoading, isError, refetch } = useEmailPracticeDetail(id);

  const [mainTab, setMainTab] = useState<MainTab>("original");
  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState<number>(1);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (isError || !email) {
    return (
      <DetailErrorState
        title="Không tìm thấy bài luyện email"
        message="Bài luyện email không tồn tại hoặc đã bị xóa. Vui lòng kiểm tra lại đường dẫn."
        backHref="/emails"
        backLabel="Danh sách bài luyện email"
        onRetry={() => refetch()}
      />
    );
  }

  const selectedSentence =
    email.sentences.find((s) => s.orderIndex === selectedSentenceIndex) ||
    email.sentences[0];

  const allVocabulariesCount = email.sentences.reduce(
    (acc, s) => acc + (s.vocabularyHints?.length || 0),
    0
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <EmailHeader email={email} />

      <div className="flex items-center gap-2 border-b border-border/70 pb-3">
        <div className="inline-flex rounded-xl bg-muted/50 p-1 border border-border/60">
          <button
            onClick={() => setMainTab("original")}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 text-sm md:text-base font-medium rounded-lg transition-all cursor-pointer",
              mainTab === "original"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <FileText className="size-4 text-primary" />
            <span>Đọc thư phản hồi</span>
          </button>

          <button
            onClick={() => setMainTab("study")}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 text-sm md:text-base font-medium rounded-lg transition-all cursor-pointer",
              mainTab === "study"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="size-4 text-primary" />
            <span>Phân tích từng câu</span>
          </button>
        </div>
      </div>

      {mainTab === "original" ? (
        <EmailOriginalReader
          email={email}
          onSwitchToStudy={() => setMainTab("study")}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 xl:col-span-8">
            <EmailSentenceBreakdown
              sentences={email.sentences}
              selectedSentenceIndex={selectedSentenceIndex}
              onSelectSentence={setSelectedSentenceIndex}
            />
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <EmailInsightSidebar
              emailId={email.id}
              totalSentences={email.totalSentences}
              selectedSentence={selectedSentence}
              allVocabulariesCount={allVocabulariesCount}
            />
          </div>
        </div>
      )}
    </div>
  );
}
