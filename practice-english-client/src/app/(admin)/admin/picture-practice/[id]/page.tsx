"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  FileText,
  HelpCircle,
  Calendar,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { usePicturePracticeDetail } from "@/hooks/usePicturePractice";
import { useSentenceDetailHighlight } from "@/hooks/useSentenceDetailHighlight";
import { SentenceScrollNav } from "@/components/admin/SentenceScrollNav";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { formatDateOnly, cn } from "@/lib/utils";

interface AdminPicturePracticeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminPicturePracticeDetailPage({
  params,
}: AdminPicturePracticeDetailPageProps) {
  const { id } = use(params);
  const { data: set, isLoading } = usePicturePracticeDetail(id);

  const { highlightedOrder, handleScrollToSentence } =
    useSentenceDetailHighlight({ cardIdPrefix: "sentence-card-" });

  const navSentences = useMemo(() => {
    return (set?.sentences || []).map((s) => ({
      orderIndex: s.orderIndex,
      englishText: `${s.firstWord} / ${s.secondWord}`,
      vietnameseText: s.sampleAnswers?.[0]?.vietnamese || s.contextDescription,
    }));
  }, [set?.sentences]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải thông tin chi tiết bộ đề tranh...
        </p>
      </div>
    );
  }

  if (!set) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy bộ đề miêu tả tranh hoặc đã bị xóa.
        </p>
        <Link href="/admin/picture-practice">
          <Button variant="outline" size="sm" className="gap-2 rounded-xl text-sm">
            <ArrowLeft className="size-4" />
            <span>Quay lại danh sách</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref="/admin/picture-practice"
        backLabel="Quay lại danh sách bộ đề tranh"
        title={set.title}
        icon={ImageIcon}
        badges={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 text-xs md:text-sm font-semibold"
            >
              {set.topicName || "Chưa phân loại"}
            </Badge>
            <Badge variant="secondary" className="text-xs md:text-sm font-medium">
              {set.totalQuestions || set.sentences?.length || 0} câu hỏi tranh
            </Badge>
            <Badge
              variant="outline"
              className="text-xs md:text-sm font-normal text-muted-foreground gap-1"
            >
              <Calendar className="size-3" />
              <span>Ngày tạo: {formatDateOnly(set.createdAt)}</span>
            </Badge>
          </div>
        }
        actions={
          <Link href={`/admin/picture-practice/${set.id}/edit`}>
            <Button
              size="sm"
              className="gap-2 rounded-xl h-10 px-4 self-start sm:self-auto font-medium shadow-xs cursor-pointer"
            >
              <Pencil className="size-4" />
              <span className="text-sm">Chỉnh sửa bộ đề này</span>
            </Button>
          </Link>
        }
      />

      <SentenceScrollNav
        sentences={navSentences}
        activeOrderIndex={highlightedOrder}
        onSelectSentence={handleScrollToSentence}
        className="sticky top-0 z-10 bg-background/95 backdrop-blur-md shadow-xs"
      />

      <div className="flex items-center justify-between text-sm md:text-base text-muted-foreground px-1">
        <span>Chi tiết từng bức tranh và tiêu chí chấm điểm</span>
        <span className="font-semibold text-foreground">
          Tổng cộng {set.sentences?.length || 0} bức tranh
        </span>
      </div>

      {/* List of Question Cards inside overflow container */}
      <div className="space-y-6 max-h-[calc(100vh-280px)] min-h-[400px] overflow-y-auto pr-2 pb-6 scroll-smooth">
        {set.sentences?.map((sentence) => (
          <Card
            id={`sentence-card-${sentence.orderIndex}`}
            key={sentence.id || sentence.orderIndex}
            className={cn(
              "rounded-2xl border transition-all duration-300 shadow-2xs overflow-hidden scroll-mt-20 ml-1",
              highlightedOrder === sentence.orderIndex
                ? "border-primary ring-2 ring-primary/25 shadow-md bg-primary/5"
                : "border-border/70"
            )}
          >
            <CardHeader className="py-3 px-5 border-b border-border/50 bg-muted/20 flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2.5">
                <Badge
                  variant="secondary"
                  className="font-bold text-sm bg-primary/10 text-primary border-primary/20 rounded-lg px-2.5 py-0.5"
                >
                  Câu {sentence.orderIndex}
                </Badge>
              </div>

              <Badge variant="secondary" className="text-xs md:text-sm font-medium">
                {sentence.sampleAnswers?.length || 0} đáp án mẫu
              </Badge>
            </CardHeader>

            <CardContent className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Image & Keywords Column */}
                <div className="space-y-3">
                  <div className="w-full aspect-[4/3] rounded-xl border border-border/80 bg-muted/30 overflow-hidden relative shadow-inner">
                    {sentence.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sentence.imageUrl}
                        alt={`Tranh câu ${sentence.orderIndex}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://placehold.co/400x300?text=Invalid+Image+URL";
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <ImageIcon className="size-8" />
                        <span className="text-sm mt-1">Không có ảnh</span>
                      </div>
                    )}
                  </div>

                  {/* 2 Keywords placed directly under the picture */}
                  <div className="p-3 rounded-xl bg-card border border-border/70 shadow-2xs space-y-2">
                    <span className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                      <KeyRound className="size-4 text-primary" />
                      <span>2 từ khóa bắt buộc:</span>
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className="bg-primary/10 text-primary border-primary/25 text-sm md:text-base font-bold font-mono px-3 py-1 rounded-lg shadow-2xs"
                      >
                        {sentence.firstWord}
                      </Badge>
                      <span className="text-muted-foreground font-bold text-xs">/</span>
                      <Badge
                        variant="outline"
                        className="bg-primary/10 text-primary border-primary/25 text-sm md:text-base font-bold font-mono px-3 py-1 rounded-lg shadow-2xs"
                      >
                        {sentence.secondWord}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Question Info & Sample Answers */}
                <div className="md:col-span-2 space-y-4">
                  {/* Context Description */}
                  <div className="p-4 rounded-xl bg-card border border-border/60 space-y-1.5">
                    <span className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                      <FileText className="size-4 text-primary" />
                      <span>Mô tả bối cảnh tranh</span>
                    </span>
                    <p className="text-sm md:text-base leading-relaxed text-foreground">
                      {sentence.contextDescription || "Chưa có mô tả bối cảnh."}
                    </p>
                  </div>

                  {/* Sample Answers */}
                  <div className="space-y-2">
                    <span className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-emerald-500" />
                      <span>Đáp án mẫu chuẩn ({sentence.sampleAnswers?.length || 0})</span>
                    </span>

                    <div className="space-y-2">
                      {sentence.sampleAnswers?.map((ans, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl border border-border/60 bg-muted/20 space-y-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs md:text-sm font-bold text-primary">
                              #{idx + 1}
                            </span>
                            <p className="text-sm md:text-base font-semibold text-foreground">
                              {ans.english}
                            </p>
                          </div>
                          <p className="text-sm md:text-base text-muted-foreground pl-5 italic">
                            {ans.vietnamese}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Explanation */}
                  {sentence.explanation && (
                    <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1 text-sm md:text-base text-muted-foreground">
                      <span className="text-sm md:text-base font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <HelpCircle className="size-4" />
                        <span>Mẹo làm bài & lưu ý:</span>
                      </span>
                      <p className="leading-relaxed">{sentence.explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
