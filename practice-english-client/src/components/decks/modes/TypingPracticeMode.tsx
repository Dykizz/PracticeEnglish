"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { AlertCircle, CheckCircle2, XCircle, ArrowRight, Volume2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/common/LevelBadge";
import { SrsRating, StudyCardDto } from "@/types/deck";
import { CefrLevel, PartOfSpeech } from "@/types/vocabulary";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { LetterCellGrid } from "./LetterCellGrid";

interface TypingPracticeModeProps {
  card: StudyCardDto;
  onRate: (rating: SrsRating) => void;
  onPlayAudio: () => void;
}

export function TypingPracticeMode({
  card,
  onRate,
  onPlayAudio,
}: TypingPracticeModeProps) {
  const [typedInput, setTypedInput] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const targetWord = card.vocabulary.word.trim();
  const isMatch = typedInput.trim().toLowerCase() === targetWord.toLowerCase();

  const hasTypingError = useMemo(() => {
    for (let i = 0; i < typedInput.length; i++) {
      if (typedInput[i].toLowerCase() !== targetWord[i]?.toLowerCase()) {
        return true;
      }
    }
    return false;
  }, [typedInput, targetWord]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (hasSubmitted) return;
    const val = e.target.value.slice(0, targetWord.length);
    setTypedInput(val);
  };

  const handleSubmit = useCallback(() => {
    if (!typedInput.trim() || hasSubmitted) return;
    setHasSubmitted(true);
    onPlayAudio();
  }, [typedInput, hasSubmitted, onPlayAudio]);

  const handleContinue = useCallback(() => {
    if (!hasSubmitted) return;
    const rating: SrsRating = isMatch ? SrsRating.Easy : SrsRating.Again;
    setTypedInput("");
    setHasSubmitted(false);
    onRate(rating);
  }, [hasSubmitted, isMatch, onRate]);

  const handleRevealNextHint = () => {
    if (hasSubmitted || typedInput.length >= targetWord.length) return;
    const nextChar = targetWord[typedInput.length];
    setTypedInput((prev) => prev + nextChar);
    focusInput();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (hasSubmitted) {
          handleContinue();
        } else if (typedInput.trim().length > 0) {
          handleSubmit();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasSubmitted, typedInput, handleContinue, handleSubmit]);

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="relative p-4 sm:p-5 rounded-3xl border-2 border-border/80 bg-card shadow-lg backdrop-blur-md space-y-3.5 overflow-hidden">
        <TypingHeader
          partOfSpeech={card.vocabulary.partOfSpeech}
          cefrLevel={card.vocabulary.cefrLevel}
          hasSubmitted={hasSubmitted}
          canHint={typedInput.length < targetWord.length}
          onHint={handleRevealNextHint}
          onPlayAudio={onPlayAudio}
        />

        <div className="text-center space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Hãy gõ từ tiếng Anh theo từng ô:
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-primary leading-snug">
            {card.vocabulary.vietnameseMeaning}
          </h2>
          {card.vocabulary.phonetic && (
            <p className="text-xs font-mono text-muted-foreground">{card.vocabulary.phonetic}</p>
          )}
        </div>

        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="done"
            readOnly={hasSubmitted}
            aria-label="Nhập từ tiếng Anh theo từng ô"
            value={typedInput}
            onChange={handleInputChange}
            className={
              hasSubmitted
                ? "sr-only pointer-events-none"
                : "absolute inset-0 z-10 w-full h-full opacity-0 text-base cursor-text"
            }
          />

          <LetterCellGrid
            targetWord={targetWord}
            typedValue={typedInput}
            hasSubmitted={hasSubmitted}
            onClick={focusInput}
          />
        </div>

        {!hasSubmitted && typedInput.length > 0 && (
          <div className="text-center text-xs transition-all">
            {hasTypingError ? (
              <span className="inline-flex items-center gap-1.5 text-rose-500 font-semibold animate-pulse">
                <AlertCircle className="size-3.5 shrink-0" />
                <span>
                  Ký tự màu đỏ chưa đúng{" "}
                  <span className="hidden sm:inline">- hãy bấm phím xóa (Backspace) để sửa lại</span>
                  <span className="sm:hidden">- hãy xóa để sửa lại</span>
                </span>
              </span>
            ) : isMatch ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>
                  Chính xác 100%!{" "}
                  <span className="hidden sm:inline">Nhấn Enter để xác nhận</span>
                </span>
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Các chữ cái đã gõ đều chính xác, tiếp tục gõ chữ tiếp theo...
              </span>
            )}
          </div>
        )}

        <div className="pt-1">
          <TypingFeedback
            hasSubmitted={hasSubmitted}
            isMatch={isMatch}
            mnemonic={card.vocabulary.mnemonic}
            canSubmit={!!typedInput.trim()}
            onSubmit={handleSubmit}
            onContinue={handleContinue}
          />
        </div>

        {card.vocabulary.example && (
          <div className="text-center text-xs text-muted-foreground italic border-t border-border/50 pt-2.5">
            &quot;
            {card.vocabulary.example.replace(
              new RegExp(`\\b${targetWord}\\b`, "gi"),
              " [ _____ ] "
            )}
            &quot;
          </div>
        )}
      </div>
    </div>
  );
}

// --- Subcomponents nội bộ phục vụ riêng cho chế độ Typing ---

interface TypingHeaderProps {
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  hasSubmitted: boolean;
  canHint: boolean;
  onHint: () => void;
  onPlayAudio: () => void;
}

function TypingHeader({
  partOfSpeech,
  cefrLevel,
  hasSubmitted,
  canHint,
  onHint,
  onPlayAudio,
}: TypingHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 rounded-md">
          {getPartOfSpeechLabel(partOfSpeech)}
        </Badge>
        <LevelBadge level={cefrLevel} className="rounded-lg" />
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onHint}
          disabled={hasSubmitted || !canHint}
          className="h-7 text-[11px] gap-1 px-2.5 rounded-lg border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 cursor-pointer"
          title="Điền trước 1 chữ cái"
        >
          <Lightbulb className="size-3" />
          <span>Gợi ý 1 chữ</span>
        </Button>

        <button
          type="button"
          onClick={onPlayAudio}
          className="size-7 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-all cursor-pointer"
          title="Nghe phát âm"
        >
          <Volume2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

interface TypingFeedbackProps {
  hasSubmitted: boolean;
  isMatch: boolean;
  mnemonic?: string | null;
  canSubmit: boolean;
  onSubmit: () => void;
  onContinue: () => void;
}

function TypingFeedback({
  hasSubmitted,
  isMatch,
  mnemonic,
  canSubmit,
  onSubmit,
  onContinue,
}: TypingFeedbackProps) {
  if (!hasSubmitted) {
    return (
      <Button
        size="lg"
        onClick={onSubmit}
        disabled={!canSubmit}
        className="w-full h-12 text-sm sm:text-base font-bold rounded-2xl shadow-md cursor-pointer"
      >
        <span>Kiểm tra chính tả</span>
        <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-mono bg-primary-foreground/20 text-primary-foreground rounded">
          Enter
        </kbd>
      </Button>
    );
  }

  return (
    <div className="space-y-3 animate-in fade-in-0 duration-200">
      {isMatch ? (
        <div className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
          <CheckCircle2 className="size-5" />
          <span>Chính xác tuyệt đối! Bạn nhớ mặt chữ rất chuẩn.</span>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 space-y-1.5 text-center">
          <div className="flex items-center justify-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <XCircle className="size-5 shrink-0" />
            <span>Chính tả chưa đúng! Xem đối chiếu từng ô chữ ở trên.</span>
          </div>
          {mnemonic && (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              <strong>Mẹo nhớ:</strong> {mnemonic}
            </p>
          )}
        </div>
      )}

      <Button
        type="button"
        size="lg"
        onClick={onContinue}
        className="w-full h-12 text-sm sm:text-base font-bold gap-2 rounded-2xl shadow-md cursor-pointer"
      >
        <span>Tiếp tục từ tiếp theo</span>
        <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}
