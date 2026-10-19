"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  CheckCircle2,
  HelpCircle,
  FileText,
  KeyRound,
  Sparkles,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SentenceScrollNav } from "@/components/admin/SentenceScrollNav";
import { CreatePictureSentencePayload } from "@/types/picture-practice";
import { picturePracticeService } from "@/services/picture-practice-service";
import { MediaUploader } from "@/components/ui/MediaUploader";
import { useSentenceList } from "@/hooks/useSentenceList";
import { cn } from "@/lib/utils";

interface PicturePracticeSentencesStepProps {
  sentences: CreatePictureSentencePayload[];
  onChange: (updater: CreatePictureSentencePayload[] | ((prev: CreatePictureSentencePayload[]) => CreatePictureSentencePayload[])) => void;
}

export function PicturePracticeSentencesStep({
  sentences,
  onChange,
}: PicturePracticeSentencesStepProps) {
  const [generatingIndices, setGeneratingIndices] = useState<Set<number>>(new Set());

  const {
    activeOrderIndex,
    setActiveOrderIndex,
    handleSelectSentence,
    handleAddSentence,
    handleUpdateSentence,
    handleMoveSentence,
    handleDeleteSentence,
  } = useSentenceList<CreatePictureSentencePayload>({
    sentences,
    onChange,
    cardIdPrefix: "question-card-",
  });

  const handleAiGenerate = async (index: number) => {
    const sentence = sentences[index];
    if (!sentence?.imageUrl?.trim()) {
      toast.error("Vui lòng tải lên hoặc dán URL hình ảnh trước khi dùng AI tạo nội dung.");
      return;
    }

    setGeneratingIndices((prev) => new Set(prev).add(index));
    try {
      const result = await picturePracticeService.generateSentence({
        imageUrl: sentence.imageUrl.trim(),
        firstWord: sentence.firstWord.trim() || undefined,
        secondWord: sentence.secondWord.trim() || undefined,
      });

      onChange((prevSentences) =>
        prevSentences.map((s, i) => {
          if (i !== index) return s;
          return {
            ...s,
            contextDescription: result.contextDescription || s.contextDescription,
            firstWord: s.firstWord.trim() ? s.firstWord : (result.firstWord || s.firstWord),
            secondWord: s.secondWord.trim() ? s.secondWord : (result.secondWord || s.secondWord),
            sampleAnswers:
              result.sampleAnswers && result.sampleAnswers.length > 0
                ? result.sampleAnswers.map((a: { english: string; vietnamese: string }) => ({
                    english: a.english,
                    vietnamese: a.vietnamese,
                  }))
                : s.sampleAnswers,
            explanation: result.explanation || s.explanation,
          };
        })
      );
      toast.success(
        `AI đã phân tích và điền nội dung câu hỏi #${sentence.orderIndex || index + 1} thành công!`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI không thể phân tích hình ảnh. Vui lòng thử lại.";
      toast.error(message);
    } finally {
      setGeneratingIndices((prev) => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
    }
  };

  const handleAddQuestion = () => {
    handleAddSentence((nextOrder) => ({
      orderIndex: nextOrder,
      imageUrl: "",
      contextDescription: "",
      firstWord: "",
      secondWord: "",
      sampleAnswers: [{ english: "", vietnamese: "" }],
      explanation: "",
    }));
  };

  const handleUpdateField = <K extends keyof CreatePictureSentencePayload>(
    index: number,
    field: K,
    value: CreatePictureSentencePayload[K]
  ) => {
    handleUpdateSentence(index, (s) => ({ ...s, [field]: value }));
  };

  const handleAddSampleAnswer = (sentenceIndex: number) => {
    handleUpdateSentence(sentenceIndex, (s) => ({
      ...s,
      sampleAnswers: [...s.sampleAnswers, { english: "", vietnamese: "" }],
    }));
  };

  const handleUpdateSampleAnswer = (
    sentenceIndex: number,
    answerIndex: number,
    field: "english" | "vietnamese",
    value: string
  ) => {
    handleUpdateSentence(sentenceIndex, (s) => ({
      ...s,
      sampleAnswers: s.sampleAnswers.map((a, aIdx) =>
        aIdx === answerIndex ? { ...a, [field]: value } : a
      ),
    }));
  };

  const handleDeleteSampleAnswer = (
    sentenceIndex: number,
    answerIndex: number
  ) => {
    handleUpdateSentence(sentenceIndex, (s) => ({
      ...s,
      sampleAnswers:
        s.sampleAnswers.length > 1
          ? s.sampleAnswers.filter((_, aIdx) => aIdx !== answerIndex)
          : s.sampleAnswers,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <span>Danh sách các câu hỏi tranh ({sentences.length})</span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Cung cấp ảnh minh họa, từ khóa bắt buộc bên dưới ảnh và các câu trả lời mẫu cho từng tranh.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleAddQuestion}
          size="sm"
          className="gap-1.5 rounded-xl h-10 px-4 font-semibold shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Thêm tranh mới</span>
        </Button>
      </div>

      {sentences.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl bg-muted/20 text-center gap-3">
          <div className="p-3.5 rounded-2xl bg-muted/60 text-muted-foreground">
            <ImageIcon className="size-9" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground">
              Chưa có câu hỏi tranh nào
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
              Nhấn nút bên dưới để thêm bức tranh đầu tiên cho bộ đề thi này.
            </p>
          </div>
          <Button
            type="button"
            onClick={handleAddQuestion}
            className="rounded-xl text-sm font-semibold h-10 px-5 gap-2 shadow-xs mt-2 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Thêm câu hỏi tranh #1</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Sentence Scroll Nav */}
          <SentenceScrollNav
            sentences={sentences.map((s) => ({
              orderIndex: s.orderIndex,
              englishText:
                s.firstWord && s.secondWord
                  ? `${s.firstWord} & ${s.secondWord}`
                  : undefined,
              vietnameseText: s.contextDescription,
            }))}
            activeOrderIndex={activeOrderIndex}
            onSelectSentence={handleSelectSentence}
            className="sticky top-0 z-10 bg-background/95 backdrop-blur-md shadow-xs p-3.5 border border-border/70 rounded-2xl"
          />

          {/* List of Sentence Cards inside overflow container */}
          <div className="space-y-6 max-h-[calc(100vh-280px)] min-h-[450px] overflow-y-auto px-3 pb-6 scroll-smooth ">
            {sentences.map((sentence, index) => (
              <Card
                id={`question-card-${sentence.orderIndex}`}
                key={index}
                className={cn(
                  "rounded-2xl border transition-all duration-200 shadow-2xs overflow-hidden scroll-mt-20",
                  activeOrderIndex === sentence.orderIndex
                    ? "border-primary/50 shadow-md ring-1 ring-primary/20"
                    : "border-border/70"
                )}
                onClick={() => setActiveOrderIndex(sentence.orderIndex)}
              >
                <CardHeader className="py-3 px-5 border-b border-border/50 bg-muted/20 flex flex-row items-center justify-between space-y-0">
                  <div className="flex items-center gap-2.5">
                    <Badge
                      variant="secondary"
                      className="font-bold text-sm bg-primary/10 text-primary border-primary/20 rounded-lg px-2.5 py-0.5"
                    >
                      Câu {sentence.orderIndex || index + 1}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={generatingIndices.has(index) || !sentence.imageUrl.trim()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAiGenerate(index);
                      }}
                      className={cn(
                        "h-8 px-3 rounded-xl text-xs font-semibold gap-1.5 transition-all shadow-2xs cursor-pointer",
                        sentence.imageUrl.trim()
                          ? "border-primary/40 text-primary bg-primary/5 hover:bg-primary/10 hover:border-primary/60"
                          : "text-muted-foreground opacity-60 cursor-not-allowed"
                      )}
                      title={
                        sentence.imageUrl.trim()
                          ? "AI phân tích hình ảnh và tự động điền các trường"
                          : "Vui lòng nhập URL hoặc tải ảnh lên trước khi dùng AI"
                      }
                    >
                      {generatingIndices.has(index) ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin text-primary" />
                          <span>AI đang phân tích...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-3.5 text-primary" />
                          <span>AI Điền tự động</span>
                        </>
                      )}
                    </Button>

                    <div className="h-4 w-px bg-border/60 mx-0.5" />

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={index === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSentence(index, "up");
                      }}
                      className="size-8 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                      title="Di chuyển lên trên"
                    >
                      <ChevronUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={index === sentences.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSentence(index, "down");
                      }}
                      className="size-8 p-0 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                      title="Di chuyển xuống dưới"
                    >
                      <ChevronDown className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSentence(index);
                      }}
                      className="size-8 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                      title="Xóa câu hỏi này"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Left Column: Image Preview + 2 Keywords directly underneath */}
                    <div className="space-y-4">
                      {/* Image Preview */}
                      <div className="space-y-1.5">
                        <span className="text-sm md:text-base font-semibold text-foreground/85 block">
                          Hình ảnh minh họa
                        </span>
                        <div className="w-full aspect-[4/3] rounded-xl border border-border/80 bg-muted/30 overflow-hidden flex items-center justify-center relative shadow-inner">
                          {sentence.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={sentence.imageUrl}
                              alt={`Preview câu ${index + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "https://placehold.co/400x300?text=Invalid+Image+URL";
                              }}
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60 p-4 text-center">
                              <ImageIcon className="size-8" />
                              <span className="text-xs">Chưa có ảnh</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 2 Keywords placed directly under the image */}
                      <div className="p-3.5 rounded-xl bg-card border border-border/70 shadow-2xs space-y-2.5">
                        <label className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                          <KeyRound className="size-4 text-primary" />
                          <span>2 từ khóa bắt buộc</span>
                          <span className="text-destructive">*</span>
                        </label>
                        <div className="space-y-2">
                          <div className="space-y-1">
                            <label className="text-sm md:text-base font-semibold text-foreground/85">
                              Từ khóa 1
                            </label>
                            <Input
                              placeholder="Ví dụ: interview"
                              value={sentence.firstWord}
                              onChange={(e) =>
                                handleUpdateField(index, "firstWord", e.target.value)
                              }
                              className="h-10 text-base md:text-base rounded-lg font-semibold text-primary"
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-sm md:text-base font-semibold text-foreground/85">
                              Từ khóa 2
                            </label>
                            <Input
                              placeholder="Ví dụ: shake"
                              value={sentence.secondWord}
                              onChange={(e) =>
                                handleUpdateField(index, "secondWord", e.target.value)
                              }
                              className="h-10 text-base md:text-base rounded-lg font-semibold text-primary"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Image URL, Context Description, Sample Answers, Explanation */}
                    <div className="md:col-span-2 space-y-4">
                      {/* Image URL Input */}
                      <div className="space-y-1.5">
                        <label className="text-sm md:text-base font-semibold text-foreground/85 flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <ImageIcon className="size-4 text-primary" />
                            <span>Đường dẫn hình ảnh</span>
                            <span className="text-destructive">*</span>
                          </span>
                          <MediaUploader
                            value={sentence.imageUrl}
                            folder="picture-practice"
                            onChange={(url) =>
                              handleUpdateField(index, "imageUrl", url)
                            }
                          />
                        </label>
                        <Input
                          placeholder="https://res.cloudinary.com/... hoặc tải ảnh lên ở nút bên trên"
                          value={sentence.imageUrl}
                          onChange={(e) =>
                            handleUpdateField(index, "imageUrl", e.target.value)
                          }
                          className="h-10 text-base md:text-base rounded-xl font-mono"
                          required
                        />
                      </div>

                      {/* Context Description */}
                      <div className="space-y-1.5">
                        <label className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                          <FileText className="size-4 text-primary" />
                          <span>Mô tả bối cảnh tranh</span>
                          <span className="text-destructive">*</span>
                        </label>
                        <Textarea
                          placeholder="Mô tả bối cảnh tranh bằng tiếng Việt hoặc tiếng Anh (được AI dùng làm tiêu chuẩn đánh giá nội dung câu)..."
                          value={sentence.contextDescription}
                          onChange={(e) =>
                            handleUpdateField(
                              index,
                              "contextDescription",
                              e.target.value
                            )
                          }
                          rows={3}
                          className="text-base md:text-base rounded-xl leading-relaxed text-foreground"
                          required
                        />
                      </div>

                      {/* Sample Answers Section */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                            <CheckCircle2 className="size-4 text-emerald-500" />
                            <span>Đáp án mẫu chuẩn</span>
                            <span className="text-destructive">*</span>
                          </label>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddSampleAnswer(index)}
                            className="h-8 text-xs font-semibold gap-1 rounded-lg px-2.5 cursor-pointer"
                          >
                            <Plus className="size-3.5" />
                            <span>Thêm đáp án mẫu</span>
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {sentence.sampleAnswers.map((answer, ansIdx) => (
                            <div
                              key={ansIdx}
                              className="p-3.5 rounded-xl border border-border/70 bg-background/50 space-y-2.5 relative group"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm md:text-base font-semibold text-foreground/85">
                                  Đáp án mẫu #{ansIdx + 1}
                                </span>
                                {sentence.sampleAnswers.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDeleteSampleAnswer(index, ansIdx)}
                                    className="size-6 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md cursor-pointer"
                                    title="Xóa đáp án mẫu này"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </Button>
                                )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-sm md:text-base font-semibold text-foreground/85">
                                    Câu tiếng Anh chuẩn
                                  </label>
                                  <Textarea
                                    placeholder="A woman is holding some documents."
                                    value={answer.english}
                                    onChange={(e) =>
                                      handleUpdateSampleAnswer(
                                        index,
                                        ansIdx,
                                        "english",
                                        e.target.value
                                      )
                                    }
                                    rows={2}
                                    className="text-base md:text-base rounded-lg resize-none leading-relaxed"
                                    required
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm md:text-base font-semibold text-foreground/85">
                                    Bản dịch tiếng Việt
                                  </label>
                                  <Textarea
                                    placeholder="Người phụ nữ đang cầm một vài tài liệu."
                                    value={answer.vietnamese}
                                    onChange={(e) =>
                                      handleUpdateSampleAnswer(
                                        index,
                                        ansIdx,
                                        "vietnamese",
                                        e.target.value
                                      )
                                    }
                                    rows={2}
                                    className="text-base md:text-base rounded-lg resize-none leading-relaxed"
                                    required
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Explanation (Optional) */}
                      <div className="space-y-1.5">
                        <label className="text-sm md:text-base font-semibold text-foreground/85 flex items-center gap-1.5">
                          <HelpCircle className="size-4 text-primary" />
                          <span>Giải thích ngữ pháp / mẹo làm bài (tùy chọn)</span>
                        </label>
                        <Textarea
                          placeholder="Mẹo dùng thì hiện tại tiếp diễn, cách phối hợp 2 từ khóa trong câu đơn..."
                          value={sentence.explanation || ""}
                          onChange={(e) =>
                            handleUpdateField(index, "explanation", e.target.value)
                          }
                          rows={2}
                          className="text-base md:text-base rounded-xl resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
