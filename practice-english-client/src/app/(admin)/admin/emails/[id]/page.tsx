"use client";

import { use, useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  ListOrdered,
  BookOpen,
  Lightbulb,
  Loader2,
  Calendar,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEmailPracticeDetail } from "@/hooks/useEmailPractices";
import { SentenceDetailCard } from "@/components/admin/SentenceDetailCard";
import { SentenceScrollNav } from "@/components/admin/SentenceScrollNav";
import { VocabGrammarPanel } from "@/components/admin/VocabGrammarPanel";
import { EmailPromptCard } from "../components/EmailPromptCard";
import { FullEmailViewerTab } from "../components/FullEmailViewerTab";
import { countWords, formatDateOnly } from "@/lib/utils";

interface AdminEmailDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEmailDetailPage({
  params,
}: AdminEmailDetailPageProps) {
  const { id } = use(params);
  const { data: email, isLoading } = useEmailPracticeDetail(id);

  const wordCount = useMemo(
    () => countWords(email?.fullEnglishResponse),
    [email]
  );

  const allVocab = useMemo(() => {
    if (!email?.sentences) return [];
    return email.sentences.flatMap((s) =>
      (s.vocabularyHints || []).map((v) => ({
        ...v,
        sentenceOrder: s.orderIndex,
      }))
    );
  }, [email]);

  const allGrammar = useMemo(() => {
    if (!email?.sentences) return [];
    return email.sentences.flatMap((s) =>
      (s.grammarHints || []).map((g) => ({
        ...g,
        sentenceOrder: s.orderIndex,
      }))
    );
  }, [email]);

  const [highlightedOrder, setHighlightedOrder] = useState<number | null>(null);
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleScrollToSentence = (orderIndex: number) => {
    setHighlightedOrder(orderIndex);
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    const card = document.getElementById(`sentence-card-${orderIndex}`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedOrder(null);
    }, 2000);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải thông tin bài luyện email...
        </p>
      </div>
    );
  }

  if (!email) {
    return (
      <div className="text-center py-12 space-y-4 max-w-md mx-auto">
        <div className="size-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <Mail className="size-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">
          Không tìm thấy bài luyện email
        </h2>
        <p className="text-sm text-muted-foreground">
          Bài viết có thể đã bị xóa hoặc không tồn tại trên hệ thống.
        </p>
        <Link href="/admin/emails">
          <Button variant="outline" className="rounded-xl">
            <ArrowLeft className="size-4 mr-2" />
            Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  const createdDate = formatDateOnly(email.createdAt);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="space-y-2">
          <Link
            href="/admin/emails"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            <ArrowLeft className="size-3.5" />
            <span>Quay lại danh sách bài email</span>
          </Link>

          <div className="flex flex-col gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <Mail className="size-7 text-primary shrink-0" />
              <span>{email.title}</span>
            </h1>

            <div className="flex items-center gap-2.5 flex-wrap">
              {email.subject && (
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/20 text-xs md:text-sm font-semibold"
                >
                  Re: {email.subject}
                </Badge>
              )}
              <Badge variant="secondary" className="text-xs md:text-sm font-medium">
                {email.totalSentences} câu luyện tập
              </Badge>
              <Badge variant="secondary" className="text-xs md:text-sm font-medium">
                ~{wordCount} từ tiếng Anh
              </Badge>
              <div className="flex items-center gap-1 text-xs md:text-sm text-muted-foreground pl-1">
                <Calendar className="size-3.5" />
                <span>Tạo ngày {createdDate}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link href={`/admin/emails/${email.id}/edit`}>
            <Button
              size="sm"
              variant="default"
              className="gap-2 rounded-xl h-10 px-4 font-medium shadow-xs"
            >
              <Pencil className="size-4" />
              <span className="text-sm">Chỉnh sửa</span>
            </Button>
          </Link>
        </div>
      </div>

      <EmailPromptCard
        sender={email.sender}
        recipient={email.recipient}
        subject={email.subject}
        incomingEmail={email.incomingEmail}
        directions={email.directions}
      />

      <Tabs defaultValue="sentences" className="w-full space-y-6">
        <TabsList className="grid grid-cols-1 sm:grid-cols-3 max-w-2xl h-11 p-1 bg-muted/60 rounded-xl">
          <TabsTrigger
            value="sentences"
            className="gap-2 text-sm font-semibold rounded-lg"
          >
            <ListOrdered className="size-4" />
            <span>Danh sách câu ({email.sentences.length})</span>
          </TabsTrigger>
          <TabsTrigger
            value="full-email"
            className="gap-2 text-sm font-semibold rounded-lg"
          >
            <BookOpen className="size-4" />
            <span>Toàn văn thư mẫu</span>
          </TabsTrigger>
          <TabsTrigger
            value="vocab-grammar"
            className="gap-2 text-sm font-semibold rounded-lg"
          >
            <Lightbulb className="size-4" />
            <span>Từ vựng & Ngữ pháp ({allVocab.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sentences" className="space-y-4 mt-0">
          <SentenceScrollNav
            sentences={email.sentences}
            activeOrderIndex={highlightedOrder}
            onSelectSentence={handleScrollToSentence}
            className="sticky top-0 z-10 bg-background/95 backdrop-blur-md shadow-xs"
          />

          <div className="flex items-center justify-between text-sm md:text-base text-muted-foreground px-1">
            <span>Chi tiết từng câu luyện dịch theo thứ tự bài học</span>
            <span className="font-semibold text-foreground">
              Tổng cộng {email.sentences.length} câu
            </span>
          </div>

          <div className="space-y-4 max-h-[calc(100vh-280px)] min-h-[400px] overflow-y-auto px-2 pb-2 scroll-smooth ">
            {email.sentences && email.sentences.length > 0 ? (
              email.sentences
                .slice()
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((s) => (
                  <SentenceDetailCard
                    key={s.id}
                    sentence={s}
                    isHighlighted={highlightedOrder === s.orderIndex}
                  />
                ))
            ) : (
              <p className="text-center py-8 text-sm md:text-base text-muted-foreground">
                Bài luyện email này chưa có câu luyện tập nào.
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="full-email" className="space-y-4 mt-0">
          <FullEmailViewerTab
            englishText={email.fullEnglishResponse}
            vietnameseText={email.fullVietnameseResponse}
          />
        </TabsContent>

        <TabsContent value="vocab-grammar" className="space-y-6 mt-0">
          <VocabGrammarPanel
            vocabList={allVocab}
            grammarList={allGrammar}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
