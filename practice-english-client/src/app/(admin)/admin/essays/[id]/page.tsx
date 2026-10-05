"use client";

import { use, useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  BookOpen,
  Layers,
  Loader2,
  ListOrdered,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEssayDetail } from "@/hooks/useEssays";
import { SentenceDetailCard } from "@/components/admin/SentenceDetailCard";
import { SentenceScrollNav } from "@/components/admin/SentenceScrollNav";
import { VocabGrammarPanel } from "@/components/admin/VocabGrammarPanel";
import { FullContentPreviewTab } from "@/components/admin/FullContentPreviewTab";
import { countWords } from "@/lib/utils";

interface AdminEssayDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEssayDetailPage({
  params,
}: AdminEssayDetailPageProps) {
  const { id } = use(params);
  const { data: essay, isLoading } = useEssayDetail(id);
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

  const wordCount = useMemo(() => countWords(essay?.fullEnglishEssay), [essay]);

  const allVocab = useMemo(() => {
    if (!essay?.sentences) return [];
    return essay.sentences.flatMap((s) =>
      (s.vocabularyHints || []).map((v) => ({ ...v, sentenceOrder: s.orderIndex }))
    );
  }, [essay]);

  const allGrammar = useMemo(() => {
    if (!essay?.sentences) return [];
    return essay.sentences.flatMap((s) =>
      (s.grammarHints || []).map((g) => ({ ...g, sentenceOrder: s.orderIndex }))
    );
  }, [essay]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải thông tin chi tiết bài luận...</p>
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy bài luận hoặc bài luận đã bị xóa.
        </p>
        <Link href="/admin/essays">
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="space-y-2">
          <Link
            href="/admin/essays"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            <ArrowLeft className="size-3.5" />
            <span>Quay lại danh sách bài luận</span>
          </Link>
          <div className="flex flex-col gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {essay.title}
            </h1>
            <div className="flex items-center gap-2.5 flex-wrap">
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs md:text-sm font-semibold">
                {essay.topicName || "Chưa phân loại"}
              </Badge>
              <Badge variant="secondary" className="text-xs md:text-sm font-medium">
                {essay.totalSentences} câu luyện tập
              </Badge>
              <Badge variant="secondary" className="text-xs md:text-sm font-medium">
                ~{wordCount} từ tiếng Anh
              </Badge>
            </div>
          </div>
        </div>

        <Link href={`/admin/essays/${essay.id}/edit`}>
          <Button
            size="sm"
            className="gap-2 rounded-xl h-10 px-4 self-start sm:self-auto font-medium shadow-xs"
          >
            <Pencil className="size-4" />
            <span className="text-sm">Chỉnh sửa bài này</span>
          </Button>
        </Link>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-2xs overflow-hidden">
        <CardHeader className="px-5 border-b border-border/50 bg-muted/20">
          <CardTitle className="text-sm md:text-base font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Layers className="size-4.5 text-primary" />
            <span>Yêu cầu đề bài</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm md:text-base leading-relaxed">
          <div className="space-y-1.5 p-4 rounded-xl bg-card border border-border/50">
            <span className="font-bold text-foreground text-sm md:text-base flex items-center gap-1.5">
              <span>Đề bài tiếng Việt</span>
            </span>
            <p className="italic text-sm md:text-base leading-relaxed text-foreground/90">{essay.vietnamesePrompt}</p>
          </div>
          <div className="space-y-1.5 p-4 rounded-xl bg-card border border-border/50">
            <span className="font-bold text-foreground text-sm md:text-base flex items-center gap-1.5">
              <span>Đề bài tiếng Anh</span>
            </span>
            <p className="italic text-sm md:text-base leading-relaxed text-foreground/90">{essay.englishPrompt}</p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="sentences" className="w-full space-y-6">
        <TabsList className="grid grid-cols-1 sm:grid-cols-3 max-w-2xl h-11 p-1 bg-muted/60 rounded-xl">
          <TabsTrigger value="sentences" className="gap-2 text-sm font-semibold rounded-lg">
            <ListOrdered className="size-4" />
            <span>Danh sách câu ({essay.sentences.length})</span>
          </TabsTrigger>
          <TabsTrigger value="full-essay" className="gap-2 text-sm font-semibold rounded-lg">
            <BookOpen className="size-4" />
            <span>Toàn văn bài mẫu</span>
          </TabsTrigger>
          <TabsTrigger value="vocab-grammar" className="gap-2 text-sm font-semibold rounded-lg">
            <Lightbulb className="size-4" />
            <span>Từ vựng & Ngữ pháp ({allVocab.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sentences" className="space-y-4 mt-0">
          <SentenceScrollNav
            sentences={essay.sentences}
            activeOrderIndex={highlightedOrder}
            onSelectSentence={handleScrollToSentence}
            className="sticky top-0 z-10 bg-background/95 backdrop-blur-md shadow-xs"
          />

          <div className="flex items-center justify-between text-sm md:text-base text-muted-foreground px-1">
            <span>Chi tiết từng câu luyện dịch theo thứ tự bài học</span>
            <span className="font-semibold text-foreground">Tổng cộng {essay.sentences.length} câu</span>
          </div>

          <div className="space-y-4 max-h-[calc(100vh-280px)] min-h-[400px] overflow-y-auto pr-2 scroll-smooth">
            {essay.sentences.map((s) => (
              <SentenceDetailCard
                key={s.id}
                sentence={s}
                isHighlighted={highlightedOrder === s.orderIndex}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="full-essay" className="space-y-4 mt-0">
          <FullContentPreviewTab
            englishText={essay.fullEnglishEssay}
            vietnameseText={essay.fullVietnameseEssay}
            description="Văn bản bài luận hoàn chỉnh (phân chia theo đoạn văn tự nhiên)"
            paragraphClassName="indent-8"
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
