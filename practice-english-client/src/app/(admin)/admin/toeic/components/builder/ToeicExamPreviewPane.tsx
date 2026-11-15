"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Headphones,
  Highlighter,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import ToeicContextPane from "@/app/(main)/toeic/lr/[id]/components/ToeicContextPane";
import ToeicQuestionPane from "@/app/(main)/toeic/lr/[id]/components/ToeicQuestionPane";
import { ToeicOptionChoice, ToeicPartNumber } from "@/types/toeic";
import { ToeicExamGroupDto, UpsertToeicGroupDto } from "@/types/toeic-dto";
import { TOEIC_PARTS_META } from "./toeic-builder-utils";

const EMPTY_FLAGS: Record<number, boolean> = {};
const NOOP_TOGGLE_FLAG = () => {};

interface ToeicExamPreviewPaneProps {
  title: string;
  durationMinutes: number;
  examAudioUrl?: string;
  groups: UpsertToeicGroupDto[];
  compactSingleGroup?: boolean;
}

function toPreviewToeicGroupDto(group: UpsertToeicGroupDto): ToeicExamGroupDto {
  return {
    id: group.groupCode,
    groupCode: group.groupCode,
    partNumber: group.partNumber,
    orderIndex: group.orderIndex,
    audioUrl: group.audioUrl,
    imageUrl: group.imageUrl,
    imageAlt: group.imageAlt,
    evidenceRegions: group.evidenceRegions,
    passageText: group.passageText,
    documents: (group.passages ?? []).map((p, idx) => ({
      id: p.id,
      passageIndex: p.passageIndex ?? idx + 1,
      title: p.title,
      content: p.content,
      contentHtmlEn: p.htmlContent,
      contentHtmlVi: p.htmlContentVi,
      imageUrl: p.imageUrl,
      imageAlt: p.imageAlt,
      evidenceRegions: p.evidenceRegions,
      sentences: (p.bilingualSentences ?? []).map((s, sIdx) => ({
        id: s.id,
        orderIndex: s.index ?? sIdx + 1,
        speaker: s.speaker ?? undefined,
        englishText: s.englishText,
        vietnameseText: s.vietnameseText ?? "",
        startSeconds: s.audioStartSeconds ?? undefined,
        endSeconds: s.audioEndSeconds ?? undefined,
      })),
    })),
    transcriptSentences: group.transcriptSentences,
    vocabularies: group.targetVocabularies,
    questions: group.questions.map((q) => ({
      id: `${group.groupCode}-q-${q.questionNumber}`,
      questionNumber: q.questionNumber,
      partNumber: group.partNumber,
      promptEn: q.promptEn,
      promptVi: q.promptVi,
      correctChoice: q.correctChoice,
      evidenceSentenceIds: q.evidenceSentenceIds,
      explanation: q.explanation,
      vocabularies: q.targetVocabularies,
      options: q.options.map((opt) => ({
        key: opt.choice,
        text: opt.textEn,
        translation: opt.textVi,
      })),
    })),
  };
}

export function ToeicExamPreviewPane({
  title,
  durationMinutes,
  examAudioUrl,
  groups,
  compactSingleGroup = false,
}: ToeicExamPreviewPaneProps) {
  const sortedGroups = useMemo(
    () =>
      [...groups].sort((a, b) =>
        a.partNumber !== b.partNumber
          ? a.partNumber - b.partNumber
          : a.orderIndex - b.orderIndex
      ),
    [groups]
  );

  const [activePart, setActivePart] = useState<ToeicPartNumber | "all">("all");
  const [groupIndex, setGroupIndex] = useState(0);
  const [reviewMode, setReviewMode] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, ToeicOptionChoice | null>
  >({});
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState<number>(
    () => sortedGroups[0]?.questions[0]?.questionNumber ?? 1
  );
  const [focusedEvidenceQNum, setFocusedEvidenceQNum] = useState<number | null>(
    null
  );

  const filteredGroups = useMemo(
    () =>
      activePart === "all"
        ? sortedGroups
        : sortedGroups.filter((g) => g.partNumber === activePart),
    [sortedGroups, activePart]
  );

  const safeIndex = Math.min(groupIndex, Math.max(0, filteredGroups.length - 1));
  const currentGroup = filteredGroups[safeIndex] ?? null;

  const clientGroup = useMemo(
    () => (currentGroup ? toPreviewToeicGroupDto(currentGroup) : null),
    [currentGroup]
  );

  const effectiveAnswers = useMemo(() => {
    if (!reviewMode || !clientGroup) return selectedAnswers;
    const prefilled: Record<number, ToeicOptionChoice | null> = {};
    clientGroup.questions.forEach((q) => {
      prefilled[q.questionNumber] = q.correctChoice ?? null;
    });
    return { ...prefilled, ...selectedAnswers };
  }, [reviewMode, clientGroup, selectedAnswers]);

  const totalQuestions = useMemo(
    () => groups.reduce((acc, g) => acc + g.questions.length, 0),
    [groups]
  );

  const partCounts = useMemo(() => {
    const counts: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0,
    };
    groups.forEach((g) => {
      counts[g.partNumber] = (counts[g.partNumber] ?? 0) + g.questions.length;
    });
    return counts;
  }, [groups]);

  const handleSelectPart = (part: ToeicPartNumber | "all") => {
    setActivePart(part);
    setGroupIndex(0);
    setFocusedEvidenceQNum(null);
    const nextList =
      part === "all"
        ? sortedGroups
        : sortedGroups.filter((g) => g.partNumber === part);
    setCurrentQuestionNumber(nextList[0]?.questions[0]?.questionNumber ?? 1);
  };

  const handleNavigateGroup = (nextIdx: number) => {
    setGroupIndex(nextIdx);
    setFocusedEvidenceQNum(null);
    setCurrentQuestionNumber(
      filteredGroups[nextIdx]?.questions[0]?.questionNumber ?? 1
    );
  };

  if (sortedGroups.length === 0 || !clientGroup) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-2">
        <Eye className="size-8 mx-auto text-muted-foreground/50" />
        <h3 className="text-sm font-semibold text-foreground">
          Chưa có nhóm câu hỏi nào để xem trước
        </h3>
        <p className="text-xs text-muted-foreground">
          Hãy thêm ít nhất 1 nhóm ở tab Soạn thảo Part 1-7 để xem giao diện bài thi hoàn chỉnh.
        </p>
      </div>
    );
  }

  const hasLeftStimulus =
    clientGroup.partNumber !== 5 &&
    (Boolean(clientGroup.audioUrl || (clientGroup.partNumber <= 4 && examAudioUrl)) ||
      Boolean(clientGroup.imageUrl) ||
      (clientGroup.documents?.length ?? 0) > 0 ||
      Boolean(clientGroup.passageText) ||
      (clientGroup.transcriptSentences?.length ?? 0) > 0);

  return (
    <div className="space-y-4">
      {compactSingleGroup ? (
        <div className="flex flex-wrap items-center justify-end gap-4">
          <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground cursor-pointer">
            <Highlighter className="size-4 text-amber-500" />
            <span>Chế độ Chữa bài & Dẫn chứng</span>
            <Switch checked={reviewMode} onCheckedChange={setReviewMode} />
          </label>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[11px]">
                  Xem trước toàn bài
                </Badge>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {durationMinutes} phút • {totalQuestions} câu • {sortedGroups.length} nhóm
                </span>
              </div>
              <h2 className="text-base font-bold text-foreground">
                {title.trim() || "Đề thi TOEIC chưa đặt tên"}
              </h2>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground cursor-pointer">
              <Highlighter className="size-3.5 text-amber-500" />
              <span>Chế độ Chữa bài & Dẫn chứng</span>
              <Switch checked={reviewMode} onCheckedChange={setReviewMode} />
            </label>
          </div>

          {examAudioUrl && (
            <div className="flex items-center gap-3 rounded-xl bg-muted/40 px-3 py-2">
              <Headphones className="size-4 text-indigo-500 shrink-0" />
              <span className="text-xs font-medium text-muted-foreground shrink-0">
                Audio toàn bài:
              </span>
              <audio controls src={examAudioUrl} className="h-8 w-full max-w-md" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/50">
            <button
              type="button"
              onClick={() => handleSelectPart("all")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                activePart === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              )}
            >
              Tất cả ({sortedGroups.length} nhóm)
            </button>
            {TOEIC_PARTS_META.map((p) => {
              const count = partCounts[p.partNumber] ?? 0;
              if (count === 0) return null;
              return (
                <button
                  key={p.partNumber}
                  type="button"
                  onClick={() => handleSelectPart(p.partNumber)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums",
                    activePart === p.partNumber
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground"
                  )}
                >
                  Part {p.partNumber} ({count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!compactSingleGroup && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Badge variant="secondary" className="font-semibold">
              Part {clientGroup.partNumber}
            </Badge>
            <span className="text-xs font-medium text-foreground truncate">
              {`Nhóm ${safeIndex + 1} (${clientGroup.questions
                .map((q) => `Q${q.questionNumber}`)
                .join(", ")})`}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums shrink-0">
              • Nhóm {safeIndex + 1} / {filteredGroups.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeIndex === 0}
              onClick={() => handleNavigateGroup(safeIndex - 1)}
              className="h-8 rounded-lg gap-1 cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
              <span>Nhóm trước</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeIndex >= filteredGroups.length - 1}
              onClick={() => handleNavigateGroup(safeIndex + 1)}
              className="h-8 rounded-lg gap-1 cursor-pointer"
            >
              <span>Nhóm tiếp</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}

      <div
        className={cn(
          "grid gap-4 items-start",
          hasLeftStimulus
            ? "grid-cols-1 lg:grid-cols-12"
            : "grid-cols-1 max-w-3xl mx-auto"
        )}
      >
        {hasLeftStimulus && (
          <div className="lg:col-span-6 rounded-2xl border border-border/70 bg-card overflow-hidden">
            <ToeicContextPane
              group={clientGroup}
              examAudioUrl={examAudioUrl}
              isPracticeMode={reviewMode}
              isAnswersRevealed={reviewMode}
              focusedEvidenceQNum={focusedEvidenceQNum}
              onSelectQuestion={setCurrentQuestionNumber}
            />
          </div>
        )}

        <div
          className={cn(
            "rounded-2xl border border-border/70 bg-card overflow-hidden",
            hasLeftStimulus ? "lg:col-span-6" : "w-full"
          )}
        >
          <ToeicQuestionPane
            questions={clientGroup.questions}
            currentQuestionNumber={currentQuestionNumber}
            answers={effectiveAnswers}
            flags={EMPTY_FLAGS}
            onSelectAnswer={(qNum, choice) =>
              setSelectedAnswers((prev) => ({ ...prev, [qNum]: choice }))
            }
            onToggleFlag={NOOP_TOGGLE_FLAG}
            onSelectQuestion={setCurrentQuestionNumber}
            isPracticeMode={reviewMode}
            isPreviewMode
            focusedEvidenceQNum={focusedEvidenceQNum}
            onFocusEvidence={(qNum) =>
              setFocusedEvidenceQNum((prev) => (prev === qNum ? null : qNum))
            }
            groupVocabularies={clientGroup.vocabularies}
          />
        </div>
      </div>
    </div>
  );
}
