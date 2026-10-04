"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  BookOpen,
  Sparkles,
  BookA,
  Layers,
  Loader2,
  Columns2,
  ListOrdered,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEssayDetail } from "@/hooks/useEssays";
import { BilingualParagraphViewer, splitParagraphs } from "@/components/practice/BilingualParagraphViewer";
import { countWords } from "@/lib/utils";

interface AdminEssayDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminEssayDetailPage({
  params,
}: AdminEssayDetailPageProps) {
  const { id } = use(params);
  const { data: essay, isLoading } = useEssayDetail(id);
  const [essayViewMode, setEssayViewMode] = useState<"bilingual" | "english" | "vietnamese">("bilingual");

  const wordCount = useMemo(() => countWords(essay?.fullEnglishEssay), [essay]);

  const englishParagraphs = useMemo(
    () => splitParagraphs(essay?.fullEnglishEssay),
    [essay]
  );

  const vietnameseParagraphs = useMemo(
    () => splitParagraphs(essay?.fullVietnameseEssay),
    [essay]
  );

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
        <p className="text-xs text-muted-foreground">Đang tải thông tin chi tiết bài luận...</p>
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
          <Button variant="outline" size="sm" className="gap-2 rounded-xl">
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
            
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold">
              {essay.topicName || "Chưa phân loại"}
            </Badge>
            <Badge variant="secondary" className="text-xs font-medium">
              {essay.totalSentences} câu luyện tập
            </Badge>
            <Badge variant="secondary" className="text-xs font-medium">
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
            <span className="text-sm" >Chỉnh sửa bài này</span>
          </Button>
        </Link>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-2xs overflow-hidden">
        <CardHeader className=" px-5 border-b border-border/50 bg-muted/20">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Layers className="size-4.5 text-primary" />
            <span>Yêu cầu đề bài</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
          <div className="space-y-1.5 p-4 rounded-xl bg-card border border-border/50">
            <span className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <span>Đề bài tiếng Việt</span>
            </span>
            <p className=" italic text-sm leading-relaxed">{essay.vietnamesePrompt}</p>
          </div>
          <div className="space-y-1.5 p-4 rounded-xl bg-card border border-border/50">
            <span className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <span>Đề bài tiếng Anh</span>
            </span>
            <p className="italic text-sm leading-relaxed">{essay.englishPrompt}</p>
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
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Chi tiết từng câu luyện dịch theo thứ tự bài học</span>
            <span className="font-medium text-foreground">Tổng cộng {essay.sentences.length} câu</span>
          </div>

          <div className="space-y-4">
            {essay.sentences.map((s) => (
              <div
                key={s.id}
                className="bg-card border border-border/70 rounded-2xl p-5 shadow-2xs space-y-3.5 hover:border-border transition-colors"
              >
                <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
                  <Badge variant="secondary" className="font-bold text-sm bg-primary/10 text-primary border-primary/20 rounded-lg px-2.5 py-0.5">
                    Câu {s.orderIndex}
                  </Badge>
                  <span className="text-sm text-muted-foreground italic">
                    {s.vocabularyHints?.length || 0} từ vựng • {s.grammarHints?.length || 0} ngữ pháp
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-1.5 p-3.5 rounded-xl bg-muted/20 border border-border/30">
                    <span className="text-sm font-semibold text-muted-foreground">Bản dịch tiếng Việt:</span>
                    <p className="text-base font-medium text-foreground leading-relaxed">{s.vietnameseText}</p>
                  </div>

                  <div className="space-y-1.5 p-3.5 rounded-xl bg-primary/5 border border-primary/20">
                    <span className="text-sm font-semibold text-primary">Bản dịch tiếng Anh chuẩn:</span>
                    <p className="text-base text-primary font-medium leading-relaxed">{s.englishText}</p>
                  </div>
                </div>

                {s.alternativeAnswers?.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-sm font-semibold text-muted-foreground">
                      Các đáp án đúng khác chấp nhận được:
                    </span>
                    <div className="flex flex-col gap-2">
                      {s.alternativeAnswers.map((ans, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="text-sm font-normal bg-background p-3 rounded-lg"
                        >
                          {ans}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {(s.vocabularyHints?.length > 0 || s.grammarHints?.length > 0) && (
                  <div className="pt-2 border-t border-border/40 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {s.vocabularyHints?.length > 0 && (
                      <div className="space-y-2">
                        <span className="flex items-center gap-1.5 text-sm font-bold text-foreground/80">
                          <BookA className="size-4.5 text-primary" />
                          <span>Từ vựng trọng tâm:</span>
                        </span>
                        <div className="space-y-1.5">
                          {s.vocabularyHints.map((v, i) => (
                            <div
                              key={i}
                              className="text-sm bg-muted/30 px-3.5 py-2 rounded-xl border border-border/30 flex items-center justify-between"
                            >
                              <span>
                                <strong className="text-foreground">{v.word}</strong>{" "}
                                {v.type && <span className="text-muted-foreground italic">({v.type})</span>}
                              </span>
                              <span className="text-muted-foreground font-medium">{v.meaning}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {s.grammarHints?.length > 0 && (
                      <div className="space-y-2">
                        <span className="flex items-center gap-1.5 text-sm font-bold text-foreground/80">
                          <Sparkles className="size-4.5 text-primary" />
                          <span>Ngữ pháp & Cấu trúc:</span>
                        </span>
                        <div className="space-y-1.5">
                          {s.grammarHints.map((g, i) => (
                            <div
                              key={i}
                              className="text-sm bg-muted/30 px-3.5 py-2 rounded-xl border border-border/30 space-y-0.5"
                            >
                              <p className="text-foreground font-semibold">{g.pattern}</p>
                              <p className="text-muted-foreground text-sm">{g.usage}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="full-essay" className="space-y-4 mt-0">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border/60 shadow-2xs">
            <span className="text-xs font-semibold text-muted-foreground">
              Văn bản bài luận hoàn chỉnh (phân chia theo đoạn văn tự nhiên)
            </span>

            <div className="flex items-center gap-1.5 text-xs">
              <Button
                variant={essayViewMode === "bilingual" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setEssayViewMode("bilingual")}
                className="text-xs h-8 rounded-lg gap-1.5"
              >
                <Columns2 className="size-3.5" />
                <span>Song ngữ</span>
              </Button>
              <Button
                variant={essayViewMode === "english" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setEssayViewMode("english")}
                className="text-xs h-8 rounded-lg"
              >
                Chỉ Tiếng Anh
              </Button>
              <Button
                variant={essayViewMode === "vietnamese" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setEssayViewMode("vietnamese")}
                className="text-xs h-8 rounded-lg"
              >
                Chỉ Tiếng Việt
              </Button>
            </div>
          </div>

          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 md:p-8 bg-card">
            {essayViewMode === "bilingual" && (
              <BilingualParagraphViewer
                englishText={essay.fullEnglishEssay}
                vietnameseText={essay.fullVietnameseEssay}
                showTranslation={true}
                className="space-y-5"
              />
            )}

            {essayViewMode === "english" && (
              <div className="space-y-6 mx-auto py-2">
                {englishParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="indent-8 text-base leading-loose text-foreground"
                  >
                    {para}
                  </p>
                ))}
              </div>
            )}

            {essayViewMode === "vietnamese" && (
              <div className="space-y-6 mx-auto py-2">
                {vietnameseParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="indent-8 text-base leading-loose text-foreground"
                  >
                    {para}
                  </p>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="vocab-grammar" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-2xl border-border/70 shadow-2xs">
              <CardHeader className="py-3 px-5 border-b border-border/50">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-foreground">
                  <BookA className="size-4 text-primary" />
                  <span>Kho Từ vựng trọng tâm ({allVocab.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className=" space-y-2">
                {allVocab.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center italic">
                    Chưa có từ vựng gợi ý nào.
                  </p>
                ) : (
                  allVocab.map((v, i) => (
                    <div
                      key={i}
                      className="p-3 bg-muted/20 border border-border/40 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <strong className="text-foreground text-sm">{v.word}</strong>
                          {v.type && <span className="text-muted-foreground italic text-xs">({v.type})</span>}
                        </div>
                        <p className="text-muted-foreground">{v.meaning}</p>
                      </div>
                      <Badge variant="outline" className="text-[11px] text-muted-foreground bg-background">
                        Câu {v.sentenceOrder}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/70 shadow-2xs">
              <CardHeader className="py-3 px-5 border-b border-border/50">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-foreground">
                  <Sparkles className="size-4 text-primary" />
                  <span>Ngữ pháp & Cấu trúc câu ({allGrammar.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {allGrammar.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center italic">
                    Chưa có cấu trúc ngữ pháp nào.
                  </p>
                ) : (
                  allGrammar.map((g, i) => (
                    <div
                      key={i}
                      className="p-3 bg-muted/20 border border-border/40 rounded-xl space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-foreground font-bold">{g.pattern}</span>
                        <Badge variant="outline" className="text-[11px] text-muted-foreground bg-background">
                          Câu {g.sentenceOrder}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground">{g.usage}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
