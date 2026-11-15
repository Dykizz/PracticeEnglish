"use client";

import { memo } from "react";
import { ArrowDown, ArrowUp, Check, Highlighter, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ToeicOptionChoice, ToeicPartNumber } from "@/types/toeic";
import { UpsertToeicQuestionDto } from "@/types/toeic-dto";

export interface EvidenceOption {
  id: string;
  preview: string;
}

interface ToeicQuestionCardProps {
  question: UpsertToeicQuestionDto;
  qIndex: number;
  totalQuestions: number;
  partNumber: ToeicPartNumber;
  availableEvidences: EvidenceOption[];
  isStructureLocked?: boolean;
  onUpdateQuestion: (
    qIndex: number,
    updater: (prev: UpsertToeicQuestionDto) => UpsertToeicQuestionDto
  ) => void;
  onMoveQuestion: (qIndex: number, direction: -1 | 1) => void;
  onRemoveQuestion: (qIndex: number) => void;
  onToggleEvidence: (qIndex: number, evId: string) => void;
}

export const ToeicQuestionCard = memo(function ToeicQuestionCard({
  question,
  qIndex,
  totalQuestions,
  partNumber,
  availableEvidences,
  isStructureLocked = false,
  onUpdateQuestion,
  onMoveQuestion,
  onRemoveQuestion,
  onToggleEvidence,
}: ToeicQuestionCardProps) {
  const isAudioPromptOptional =
    partNumber === ToeicPartNumber.Part1 || partNumber === ToeicPartNumber.Part2;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-xl bg-primary/10 text-primary px-3 py-1 text-sm font-bold tabular-nums">
            Câu {question.questionNumber}
          </span>

          {totalQuestions > 1 && !isStructureLocked && (
            <div className="inline-flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={qIndex === 0}
                onClick={() => onMoveQuestion(qIndex, -1)}
                title="Đưa lên trên"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ArrowUp className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={qIndex === totalQuestions - 1}
                onClick={() => onMoveQuestion(qIndex, 1)}
                title="Đưa xuống dưới"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ArrowDown className="size-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-foreground/80 mr-1">
            Đáp án đúng:
          </span>
          {question.options.map((opt) => (
            <button
              key={opt.choice}
              type="button"
              onClick={() =>
                onUpdateQuestion(qIndex, (q) => ({
                  ...q,
                  correctChoice: opt.choice as ToeicOptionChoice,
                }))
              }
              className={cn(
                "size-9 rounded-xl text-sm font-bold border transition-colors cursor-pointer",
                question.correctChoice === opt.choice
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-background text-muted-foreground border-border hover:border-primary/50"
              )}
            >
              {opt.choice}
            </button>
          ))}

          {totalQuestions > 1 && !isStructureLocked && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemoveQuestion(qIndex)}
              title="Xóa câu hỏi"
              className="size-9 rounded-xl text-muted-foreground hover:text-destructive ml-1 cursor-pointer"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground/80">
            Đề bài tiếng Anh
          </label>
          <Input
            value={question.promptEn}
            onChange={(e) =>
              onUpdateQuestion(qIndex, (q) => ({
                ...q,
                promptEn: e.target.value,
              }))
            }
            placeholder={
              isAudioPromptOptional
                ? "Để trống nếu nghe audio hoàn toàn, hoặc nhập câu hỏi..."
                : "Nhập nội dung câu hỏi..."
            }
            className="rounded-xl h-10 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground/80">
            Dịch đề bài tiếng Việt (tùy chọn)
          </label>
          <Input
            value={question.promptVi ?? ""}
            onChange={(e) =>
              onUpdateQuestion(qIndex, (q) => ({
                ...q,
                promptVi: e.target.value,
              }))
            }
            placeholder="Bản dịch câu hỏi..."
            className="rounded-xl h-10 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {question.options.map((opt, optIdx) => (
          <div
            key={opt.choice}
            className={cn(
              "flex items-center gap-2 rounded-xl border p-2",
              question.correctChoice === opt.choice
                ? "border-emerald-500/40 bg-emerald-500/5"
                : "border-border/70 bg-background"
            )}
          >
            <span
              className={cn(
                "size-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0",
                question.correctChoice === opt.choice
                  ? "bg-emerald-600 text-white"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {opt.choice}
            </span>
            <Input
              value={opt.textEn}
              onChange={(e) =>
                onUpdateQuestion(qIndex, (q) => ({
                  ...q,
                  options: q.options.map((o, i) =>
                    i === optIdx ? { ...o, textEn: e.target.value } : o
                  ),
                }))
              }
              placeholder={`Nội dung phương án ${opt.choice}`}
              className="h-8 border-0 shadow-none focus-visible:ring-0 px-1 text-sm bg-transparent"
            />
          </div>
        ))}
      </div>

      <div className="space-y-1.5 pt-1">
        <label className="text-sm font-medium text-foreground/80">
          Giải thích đáp án
        </label>
        <Textarea
          rows={2}
          value={question.explanation.generalRationale}
          onChange={(e) =>
            onUpdateQuestion(qIndex, (q) => ({
              ...q,
              explanation: {
                ...q.explanation,
                generalRationale: e.target.value,
              },
            }))
          }
          placeholder="Giải thích lý do chọn đáp án đúng..."
          className="rounded-xl text-sm resize-none"
        />
      </div>

      {availableEvidences.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground/80 flex items-center gap-1.5">
              <Highlighter className="size-4 text-amber-500" />
              <span>
                Dẫn chứng câu trả lời ({question.evidenceSentenceIds.length} đã chọn)
              </span>
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {availableEvidences.map((ev) => {
              const selected = question.evidenceSentenceIds.includes(ev.id);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onToggleEvidence(qIndex, ev.id)}
                  title={ev.preview}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer max-w-xs",
                    selected
                      ? "bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300 font-semibold"
                      : "bg-background border-border/70 text-muted-foreground hover:border-amber-500/40"
                  )}
                >
                  {selected && <Check className="size-3 shrink-0 text-amber-600" />}
                  <span className="truncate">{ev.preview}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
