"use client";

import { useEffect, useMemo } from "react";
import { ToeicOptionChoice, ToeicPartNumber } from "@/types/toeic";
import {
  ToeicExamQuestionDto,
  ToeicVocabularyItemDto,
} from "@/types/toeic-dto";
import { Button } from "@/components/ui/button";
import { Flag } from "lucide-react";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import { cn } from "@/lib/utils";
import { getEvidenceColor } from "../constants/evidence-colors";
import ToeicGroupVocabularyCard from "./ToeicGroupVocabularyCard";
import ToeicMarkdown from "./ToeicMarkdown";

const AUDIO_ONLY_PARTS: readonly ToeicPartNumber[] = [1, 2];
const EVIDENCE_PARTS: readonly ToeicPartNumber[] = [3, 4, 6, 7];

type OptionVisualState = "correct" | "incorrect" | "dimmed" | "selected" | "default";

const OPTION_STYLES: Record<OptionVisualState, { card: string; badge: string }> = {
  correct: {
    card: "border-emerald-500 bg-linear-to-r from-emerald-500/15 via-emerald-500/5 to-transparent text-foreground shadow-2xs ring-1 ring-emerald-500/30",
    badge:
      "bg-emerald-600 border-emerald-600 text-white font-bold ring-2 ring-emerald-500/30 scale-102",
  },
  incorrect: {
    card: "border-rose-500 bg-linear-to-r from-rose-500/15 via-rose-500/5 to-transparent text-foreground/90 shadow-2xs ring-1 ring-rose-500/30",
    badge:
      "bg-rose-600 border-rose-600 text-white font-bold ring-2 ring-rose-500/30 scale-102",
  },
  dimmed: {
    card: "border-border/60 bg-muted/15 opacity-60",
    badge: "border-border bg-background text-muted-foreground",
  },
  selected: {
    card: "border-blue-500 bg-blue-500/10 text-foreground shadow-2xs ring-1 ring-blue-500/30",
    badge: "bg-blue-600 border-blue-600 text-white font-bold shadow-2xs scale-102",
  },
  default: {
    card: "border-border/80 hover:border-border hover:bg-muted/30 bg-card",
    badge: "border-border bg-background text-muted-foreground group-hover/opt:border-border",
  },
};

function getOptionVisualState({
  canRevealAnswers,
  isTargetCorrect,
  isSelected,
  isUserCorrect,
}: {
  canRevealAnswers: boolean;
  isTargetCorrect: boolean;
  isSelected: boolean;
  isUserCorrect: boolean;
}): OptionVisualState {
  if (canRevealAnswers) {
    if (isTargetCorrect) return "correct";
    if (isSelected && !isUserCorrect) return "incorrect";
    return "dimmed";
  }
  return isSelected ? "selected" : "default";
}

interface ToeicQuestionPaneProps {
  questions: ToeicExamQuestionDto[];
  currentQuestionNumber: number;
  answers: Record<number, ToeicOptionChoice | null>;
  flags: Record<number, boolean>;
  onSelectAnswer: (questionNum: number, choice: ToeicOptionChoice) => void;
  onToggleFlag: (questionNum: number) => void;
  onSelectQuestion?: (questionNum: number) => void;
  isPracticeMode?: boolean;
  focusedEvidenceQNum?: number | null;
  onFocusEvidence?: (questionNum: number) => void;
  groupVocabularies?: ToeicVocabularyItemDto[];
  isPreviewMode?: boolean;
  isReviewMode?: boolean;
  hideMark?: boolean;
  onOpenAddCustomWord?: () => void;
}

export default function ToeicQuestionPane({
  questions,
  currentQuestionNumber,
  answers,
  flags,
  onSelectAnswer,
  onToggleFlag,
  onSelectQuestion,
  isPracticeMode = false,
  focusedEvidenceQNum = null,
  onFocusEvidence,
  groupVocabularies,
  isPreviewMode = false,
  isReviewMode = false,
  hideMark = false,
  onOpenAddCustomWord,
}: ToeicQuestionPaneProps) {
  useEffect(() => {
    if (questions.length <= 1) return;
    const activeElement = document.getElementById(`question-card-${currentQuestionNumber}`);
    activeElement?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [currentQuestionNumber, questions.length]);

  const isClusteredGroup = questions.length > 1;
  const answeredInGroupCount = questions.filter(
    (q) => answers[q.questionNumber] !== null && answers[q.questionNumber] !== undefined
  ).length;
  const isGroupAllAnswered = isClusteredGroup && answeredInGroupCount === questions.length;

  const isGroupRevealedInPractice =
    isReviewMode ||
    (isPracticeMode &&
      (isClusteredGroup
        ? isGroupAllAnswered
        : questions.length === 1 && answeredInGroupCount === 1));

  const resolvedGroupVocabularies = useMemo(() => {
    if (groupVocabularies && groupVocabularies.length > 0) {
      return groupVocabularies;
    }
    const seen = new Set<string>();
    const list: ToeicVocabularyItemDto[] = [];
    questions.forEach((q) => {
      (q.vocabularies || []).forEach((v) => {
        const key = v.word.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          list.push(v);
        }
      });
    });
    return list;
  }, [groupVocabularies, questions]);

  return (
    <div
      className={cn(
        "flex-1 h-full overflow-y-auto p-3 sm:p-5 lg:p-6 flex flex-col justify-between space-y-4 bg-background scroll-smooth",
        isGroupRevealedInPractice && !isPreviewMode ? "select-text" : "select-none"
      )}
    >
      <div className="space-y-4 w-full">
        {isClusteredGroup && (
          <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/60">
            <span className="font-semibold text-foreground/90">
              Questions {questions[0].questionNumber}-{questions[questions.length - 1].questionNumber} refer to the following{" "}
              {questions[0].partNumber === 6 ? "text" : "passage(s)"}.
            </span>
            {isPracticeMode && !isReviewMode && !isGroupAllAnswered && (
              <span className="text-2xs font-mono font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                Đã làm {answeredInGroupCount}/{questions.length} câu
              </span>
            )}
          </div>
        )}

        {questions.map((question, qIdx) => {
          const qNum = question.questionNumber;
          const selectedAnswer = answers[qNum] ?? null;
          const hasAnswered = selectedAnswer !== null && selectedAnswer !== undefined;
          const canRevealAnswers =
            isReviewMode ||
            (isPracticeMode && (isClusteredGroup ? isGroupAllAnswered : hasAnswered));

          return (
            <ToeicQuestionCard
              key={qNum}
              question={question}
              questionIndexInGroup={qIdx}
              selectedAnswer={selectedAnswer}
              isFlagged={Boolean(flags[qNum])}
              isActive={qNum === currentQuestionNumber}
              canRevealAnswers={canRevealAnswers}
              isEvidenceFocused={focusedEvidenceQNum === qNum}
              isPreviewMode={isPreviewMode}
              isReviewMode={isReviewMode}
              hideMark={hideMark}
              onSelectAnswer={onSelectAnswer}
              onToggleFlag={onToggleFlag}
              onSelectQuestion={onSelectQuestion}
              onFocusEvidence={onFocusEvidence}
            />
          );
        })}

        {isGroupRevealedInPractice &&
          !isPreviewMode &&
          (resolvedGroupVocabularies.length > 0 || Boolean(onOpenAddCustomWord)) && (
            <ToeicGroupVocabularyCard
              vocabularies={resolvedGroupVocabularies}
              isPreviewMode={isPreviewMode}
              onOpenAddCustomWord={onOpenAddCustomWord}
            />
          )}
      </div>
    </div>
  );
}

interface ToeicQuestionCardProps {
  question: ToeicExamQuestionDto;
  questionIndexInGroup: number;
  selectedAnswer: ToeicOptionChoice | null;
  isFlagged: boolean;
  isActive: boolean;
  canRevealAnswers: boolean;
  isEvidenceFocused: boolean;
  isPreviewMode: boolean;
  isReviewMode: boolean;
  hideMark: boolean;
  onSelectAnswer: (questionNum: number, choice: ToeicOptionChoice) => void;
  onToggleFlag: (questionNum: number) => void;
  onSelectQuestion?: (questionNum: number) => void;
  onFocusEvidence?: (questionNum: number) => void;
}

function ToeicQuestionCard({
  question,
  questionIndexInGroup,
  selectedAnswer,
  isFlagged,
  isActive,
  canRevealAnswers,
  isEvidenceFocused,
  isPreviewMode,
  isReviewMode,
  hideMark,
  onSelectAnswer,
  onToggleFlag,
  onSelectQuestion,
  onFocusEvidence,
}: ToeicQuestionCardProps) {
  const qNum = question.questionNumber;
  const isUserCorrect = canRevealAnswers && selectedAnswer === question.correctChoice;
  const isAudioOnlyPart = AUDIO_ONLY_PARTS.includes(question.partNumber);
  const supportsEvidence = EVIDENCE_PARTS.includes(question.partNumber);
  const hasEvidence =
    canRevealAnswers &&
    supportsEvidence &&
    Boolean(question.evidenceSentenceIds && question.evidenceSentenceIds.length > 0);
  const evidenceColor = getEvidenceColor(questionIndexInGroup);

  return (
    <div
      id={`question-card-${qNum}`}
      onClick={() => onSelectQuestion?.(qNum)}
      className={cn(
        "rounded-2xl border transition-all p-3.5 sm:p-4.5 space-y-3 bg-card shadow-xs",
        canRevealAnswers && "select-text",
        isActive
          ? "border-primary ring-2 ring-primary/15 shadow-sm"
          : "border-border/80 hover:border-border"
      )}
    >
      <div className="flex items-center justify-between pb-2 border-b border-border/70">
        <span
          className={cn(
            "flex items-center justify-center size-7 rounded-lg font-mono font-bold text-xs shadow-xs transition-colors",
            isActive
              ? "bg-primary text-primary-foreground shadow-xs shadow-primary/25"
              : "bg-muted text-muted-foreground border border-border/70"
          )}
        >
          {qNum}
        </span>

        <div className="flex items-center gap-1.5">
          {hasEvidence && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFocusEvidence?.(qNum);
                onSelectQuestion?.(qNum);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 h-6.5 px-2.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer",
                isEvidenceFocused ? evidenceColor.buttonActive : evidenceColor.button
              )}
              title="Nhấn để cuộn tới và làm nổi bật câu dẫn chứng ở cột bên trái"
            >
              <span
                className={cn(
                  "size-2 rounded-full shrink-0",
                  isEvidenceFocused ? "bg-white" : evidenceColor.dot
                )}
              />
              <span>Dẫn chứng</span>
            </button>
          )}

          {!isPreviewMode && (
            <ReportContentButton
              contextLabel={`TOEIC Part ${question.partNumber} • Câu ${qNum}`}
              title={`Báo lỗi câu ${qNum}`}
              showLabel
              labelClassName="hidden sm:inline"
              className="h-6.5 px-2 rounded-lg text-xs gap-1"
            />
          )}

          {!isPreviewMode && !isReviewMode && !hideMark && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFlag(qNum);
              }}
              className={cn(
                "h-6.5 px-2 rounded-lg text-xs font-medium transition-all cursor-pointer",
                isFlagged
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <Flag
                className={cn("size-3 mr-1", isFlagged && "fill-amber-500 text-amber-500")}
              />
              <span>{isFlagged ? "Marked" : "Mark"}</span>
            </Button>
          )}
        </div>
      </div>

      {!(isAudioOnlyPart && !canRevealAnswers) &&
        (question.promptEn || (canRevealAnswers && question.promptVi)) && (
          <div className="space-y-1">
            {question.promptEn ? (
              <div>
                <h3 className="font-semibold text-foreground text-[15px] sm:text-base leading-snug">
                  {question.promptEn}
                </h3>
                {canRevealAnswers && question.promptVi && (
                  <p className="text-xs text-muted-foreground font-normal leading-relaxed mt-0.5">
                    {question.promptVi}
                  </p>
                )}
              </div>
            ) : (
              canRevealAnswers &&
              question.promptVi && (
                <p className="text-xs text-foreground/80 font-normal">{question.promptVi}</p>
              )
            )}
          </div>
        )}

      <div className="space-y-2 pt-0.5">
        {question.options.map((option) => (
          <ToeicOptionRow
            key={option.key}
            option={option}
            isSelected={selectedAnswer === option.key}
            isTargetCorrect={option.key === question.correctChoice}
            isUserCorrect={isUserCorrect}
            canRevealAnswers={canRevealAnswers}
            hideOptionText={isAudioOnlyPart && !canRevealAnswers}
            onClick={(e) => {
              e.stopPropagation();
              if (!canRevealAnswers && !isReviewMode) {
                onSelectAnswer(qNum, option.key);
              }
              onSelectQuestion?.(qNum);
            }}
          />
        ))}
      </div>

      {canRevealAnswers && <ToeicQuestionExplanation question={question} />}
    </div>
  );
}

interface ToeicOptionRowProps {
  option: ToeicExamQuestionDto["options"][number];
  isSelected: boolean;
  isTargetCorrect: boolean;
  isUserCorrect: boolean;
  canRevealAnswers: boolean;
  hideOptionText: boolean;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}

function ToeicOptionRow({
  option,
  isSelected,
  isTargetCorrect,
  isUserCorrect,
  canRevealAnswers,
  hideOptionText,
  onClick,
}: ToeicOptionRowProps) {
  const visualState = getOptionVisualState({
    canRevealAnswers,
    isTargetCorrect,
    isSelected,
    isUserCorrect,
  });
  const styles = OPTION_STYLES[visualState];

  return (
    <div
      className={cn(
        "flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border transition-all",
        canRevealAnswers ? "cursor-default" : "cursor-pointer group/opt",
        styles.card
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
        <span
          className={cn(
            "size-6.5 sm:size-7 shrink-0 rounded-lg flex items-center justify-center font-mono font-bold text-xs border transition-all shadow-2xs",
            styles.badge
          )}
        >
          {option.key}
        </span>

        {!hideOptionText && (
          <div className="min-w-0">
            <p
              className={cn(
                "text-sm sm:text-[14.5px] leading-snug text-foreground",
                isSelected || (canRevealAnswers && isTargetCorrect)
                  ? "font-bold"
                  : "font-medium"
              )}
            >
              {option.text}
            </p>

            {canRevealAnswers &&
              option.translation &&
              option.translation !== option.text && (
                <p className="text-xs text-muted-foreground mt-0.5 font-normal leading-normal">
                  {option.translation}
                </p>
              )}
          </div>
        )}
      </div>
    </div>
  );
}

function ToeicQuestionExplanation({ question }: { question: ToeicExamQuestionDto }) {
  if (!question.explanation) return null;

  return (
    <div className="mt-3 pt-3 border-t border-border/60 space-y-2 text-[13px] sm:text-sm leading-relaxed select-text animate-in fade-in duration-200">
      <div className="text-foreground/90 leading-relaxed">
        <strong className="font-semibold text-foreground">Giải thích: </strong>
        <ToeicMarkdown
          content={
            question.explanation.generalRationale ||
            question.explanation.grammarRule ||
            ""
          }
          inlineFirstParagraph
        />
      </div>

      {question.explanation.keyTakeaway && (
        <div className="text-muted-foreground leading-relaxed">
          <strong className="font-semibold text-foreground/90">Ghi nhớ: </strong>
          <ToeicMarkdown
            content={question.explanation.keyTakeaway}
            inlineFirstParagraph
          />
        </div>
      )}
    </div>
  );
}
