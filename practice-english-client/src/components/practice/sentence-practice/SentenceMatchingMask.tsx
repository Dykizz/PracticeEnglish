"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HintLevel = 1 | 2 | 3;
export type MatchingMaskMode = "writing" | "dictation";

interface SentenceMatchingMaskProps {
  targetSentence?: string;
  value: string;
  onChange: (value: string) => void;
  onNext?: () => void;
  isLastSentence?: boolean;
  mode?: MatchingMaskMode;
  headerLabel?: string;
  autoFocus?: boolean;
  onToggleAudio?: () => void;
  onComplete?: (finalText: string) => void;
  className?: string;
}

interface ParsedWordToken {
  index: number;
  raw: string;
  leadingPunct: string;
  coreWord: string;
  trailingPunct: string;
  length: number;
}

interface HintOptionConfig {
  level: HintLevel;
  label: string;
  preview: string;
  title: string;
  activeClass: string;
}

type CapsuleStatus = "matched" | "active" | "past" | "upcoming";

const MAX_PEEKS_PER_SENTENCE = 3;

const HINT_OPTIONS_BY_MODE: Record<MatchingMaskMode, HintOptionConfig[]> = {
  writing: [
    {
      level: 1,
      label: "Cấp 1",
      preview: "(____)",
      title: "Cấp 1: Thử thách - Ẩn hoàn toàn chữ cái (____)",
      activeClass:
        "bg-background text-foreground font-semibold shadow-2xs border border-border/50",
    },
    {
      level: 2,
      label: "Cấp 2",
      preview: "(A___)",
      title: "Cấp 2: Vừa phải - Gợi ý chữ cái đầu (A___)",
      activeClass: "bg-primary text-primary-foreground font-semibold shadow-2xs",
    },
    {
      level: 3,
      label: "Cấp 3",
      preview: "(A__z)",
      title: "Cấp 3: Trợ giúp cao - Gợi ý chữ đầu & chữ cuối (A__z)",
      activeClass: "bg-primary text-primary-foreground font-semibold shadow-2xs",
    },
  ],
  dictation: [
    {
      level: 1,
      label: "Cấp 1",
      preview: "(Lộ hết chữ)",
      title: "Cấp 1: Hiển thị mờ toàn bộ chữ để vừa nghe vừa gõ theo",
      activeClass: "bg-primary text-primary-foreground font-semibold shadow-2xs",
    },
    {
      level: 2,
      label: "Cấp 2",
      preview: "(Lộ vài chữ)",
      title: "Cấp 2: Hiển thị sẵn một số từ neo trong câu",
      activeClass: "bg-primary text-primary-foreground font-semibold shadow-2xs",
    },
    {
      level: 3,
      label: "Cấp 3",
      preview: "(Lộ vài ký tự)",
      title: "Cấp 3: Chỉ gợi ý chữ cái đầu và cuối của mỗi từ",
      activeClass:
        "bg-background text-foreground font-semibold shadow-2xs border border-border/50",
    },
  ],
};

const BASE_CAPSULE_CLASS =
  "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 border";

const CAPSULE_VARIANTS: Record<CapsuleStatus, string> = {
  matched:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-semibold shadow-2xs",
  active:
    "bg-background text-foreground border-primary ring-2 ring-primary/25 shadow-xs",
  past: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  upcoming:
    "bg-muted/30 text-muted-foreground/60 border-border/40 hover:border-border/70",
};

function normalizeWord(str: string): string {
  return str
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-zA-Z0-9']/g, "")
    .toLowerCase();
}

function isWordRevealedInDictationLevel2(
  wordIndex: number,
  totalWords: number
): boolean {
  if (totalWords <= 1) return false;
  if (totalWords <= 3) return wordIndex === 0;
  return wordIndex % 3 === 0;
}

function getHintChar(
  token: ParsedWordToken,
  cIdx: number,
  level: HintLevel,
  mode: MatchingMaskMode,
  totalWords: number
): string | null {
  if (mode === "dictation") {
    if (level === 1) return token.coreWord[cIdx] ?? null;
    if (level === 2) {
      return isWordRevealedInDictationLevel2(token.index, totalWords)
        ? (token.coreWord[cIdx] ?? null)
        : null;
    }
    if (cIdx === 0) return token.coreWord[0] ?? null;
    if (token.length > 2 && cIdx === token.length - 1) {
      return token.coreWord[token.length - 1] ?? null;
    }
    return null;
  }

  if (level === 1) return null;
  if (level === 2) return cIdx === 0 ? (token.coreWord[0] ?? null) : null;
  if (cIdx === 0) return token.coreWord[0] ?? null;
  if (token.length > 2 && cIdx === token.length - 1) {
    return token.coreWord[token.length - 1] ?? null;
  }
  return null;
}

export function SentenceMatchingMask({
  targetSentence,
  value,
  onChange,
  onNext,
  isLastSentence = false,
  mode = "writing",
  headerLabel,
  autoFocus = true,
  onToggleAudio,
  onComplete,
  className,
}: SentenceMatchingMaskProps) {
  const [hintLevel, setHintLevel] = useState<HintLevel>(2);
  const [isFocused, setIsFocused] = useState(false);
  const [peekedIndices, setPeekedIndices] = useState<number[]>([]);
  const [activePeekIndex, setActivePeekIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const completedReportedRef = useRef(false);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  const tokens: ParsedWordToken[] = useMemo(() => {
    if (!targetSentence || !targetSentence.trim()) return [];

    return targetSentence
      .trim()
      .split(/\s+/)
      .map((raw, index) => {
        const leadingMatch = raw.match(/^([^a-zA-Z0-9]*)/);
        const leadingPunct = leadingMatch ? leadingMatch[1] : "";
        const rest = raw.slice(leadingPunct.length);

        const trailingMatch = rest.match(/([^a-zA-Z0-9]*)$/);
        const trailingPunct = trailingMatch ? trailingMatch[1] : "";
        const coreWord = rest.slice(0, rest.length - trailingPunct.length);

        return {
          index,
          raw,
          leadingPunct,
          coreWord,
          trailingPunct,
          length: coreWord.length,
        };
      })
      .filter((t) => t.coreWord.length > 0);
  }, [targetSentence]);

  const { userWords, activeWordIndex } = useMemo(() => {
    if (!value || !value.trimStart()) {
      return { userWords: [] as string[], activeWordIndex: 0 };
    }
    const words = value.trimStart().split(/\s+/);
    return {
      userWords: words,
      activeWordIndex: Math.max(0, words.length - 1),
    };
  }, [value]);

  const totalWords = tokens.length;
  const totalLetters = useMemo(
    () => tokens.reduce((acc, t) => acc + t.length, 0),
    [tokens]
  );

  const matchedWordsCount = useMemo(() => {
    let count = 0;
    tokens.forEach((token, idx) => {
      const typed = userWords[idx];
      if (typed && normalizeWord(typed) === normalizeWord(token.coreWord)) {
        count += 1;
      }
    });
    return count;
  }, [tokens, userWords]);

  const isAllMatched = totalWords > 0 && matchedWordsCount === totalWords;
  const progressPercent =
    totalWords > 0 ? Math.round((matchedWordsCount / totalWords) * 100) : 0;

  useEffect(() => {
    if (isAllMatched && !completedReportedRef.current) {
      completedReportedRef.current = true;
      onComplete?.(value);
    } else if (!isAllMatched) {
      completedReportedRef.current = false;
    }
  }, [isAllMatched, onComplete, value]);

  const handleInputChange = (rawVal: string) => {
    const words = rawVal.trimStart().split(/\s+/);
    const activeIdx = Math.max(0, words.length - 1);
    const currentTyped = words[activeIdx] || "";
    const targetToken = tokens[activeIdx];

    if (
      targetToken &&
      currentTyped.length >= targetToken.coreWord.length &&
      normalizeWord(currentTyped) === normalizeWord(targetToken.coreWord) &&
      activeIdx < tokens.length - 1 &&
      !rawVal.endsWith(" ")
    ) {
      onChange(rawVal + " ");
      return;
    }

    onChange(rawVal);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (onToggleAudio && e.code === "Space" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onToggleAudio();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (isAllMatched && onNext) {
        onNext();
      }
      return;
    }

    if (e.key === " ") {
      const words = value.trimStart().split(/\s+/);
      const currentTyped = words[Math.max(0, words.length - 1)] || "";
      if (currentTyped === "" && value.endsWith(" ")) {
        e.preventDefault();
      }
    }
  };

  if (!targetSentence || tokens.length === 0) {
    return null;
  }

  const activeToken = tokens[activeWordIndex];
  const isPeekingCurrent = !isAllMatched && activePeekIndex === activeWordIndex;
  const remainingPeeks = Math.max(0, MAX_PEEKS_PER_SENTENCE - peekedIndices.length);
  const hasPeekedCurrentBefore = peekedIndices.includes(activeWordIndex);
  const canPeekCurrent =
    !isAllMatched &&
    Boolean(activeToken) &&
    (isPeekingCurrent || hasPeekedCurrentBefore || remainingPeeks > 0);

  const handleTogglePeek = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPeekingCurrent) {
      setActivePeekIndex(null);
    } else if (hasPeekedCurrentBefore) {
      setActivePeekIndex(activeWordIndex);
    } else if (remainingPeeks > 0) {
      setPeekedIndices((prev) => [...prev, activeWordIndex]);
      setActivePeekIndex(activeWordIndex);
    }
    inputRef.current?.focus();
  };

  const handleRewindToWord = (wordIndex: number) => {
    const sliced = userWords.slice(0, wordIndex);
    onChange(sliced.length > 0 ? sliced.join(" ") + " " : "");
    inputRef.current?.focus();
  };

  const hintOptions = HINT_OPTIONS_BY_MODE[mode];
  const showLetterBoundariesHint =
    (mode === "writing" && (hintLevel === 2 || hintLevel === 3)) ||
    (mode === "dictation" && hintLevel === 3);

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={cn(
        "relative transition-all duration-200 cursor-text overflow-hidden bg-card",
        mode === "dictation" && "rounded-2xl border border-border/70 bg-background",
        mode === "dictation" && isFocused && "border-primary/50 ring-2 ring-primary/10",
        className
      )}
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="absolute inset-0 opacity-0 cursor-text -z-10 pointer-events-none text-base"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-border/60 bg-muted/20">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary">
            <Sparkles className="size-3.5 text-primary" />
            <span>{headerLabel ?? (mode === "dictation" ? "Chép theo câu" : "Gõ so khớp")}</span>
          </div>

          <Badge
            variant="outline"
            className={cn(
              "text-[11px] font-semibold px-2 py-0.5 rounded-lg border transition-colors",
              isAllMatched
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-bold"
                : matchedWordsCount > 0
                  ? "bg-primary/10 text-primary border-primary/25"
                  : "bg-muted text-muted-foreground border-border/60"
            )}
          >
            Đã khớp {matchedWordsCount}/{totalWords} từ ({progressPercent}%)
          </Badge>
        </div>

        <div className="flex items-center gap-2 ml-auto flex-wrap">
          <div className="flex items-center gap-1 rounded-xl bg-muted/60 p-0.5 border border-border/60 text-xs">
            <span className="font-medium ml-1">
              {mode === "dictation" ? "Cấp độ:" : "Gợi ý:"}
            </span>
            {hintOptions.map((opt) => (
              <button
                key={opt.level}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHintLevel(opt.level);
                  inputRef.current?.focus();
                }}
                className={cn(
                  "px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                  hintLevel === opt.level
                    ? opt.activeClass
                    : "text-muted-foreground hover:text-foreground"
                )}
                title={opt.title}
              >
                <span>{opt.label}</span>
                <span className="hidden sm:inline font-mono ml-1 text-[11px] opacity-85">
                  {opt.preview}
                </span>
              </button>
            ))}
          </div>

          {!isAllMatched && activeToken && (
            <Button
              type="button"
              variant={isPeekingCurrent ? "secondary" : "ghost"}
              size="sm"
              disabled={!canPeekCurrent}
              onClick={handleTogglePeek}
              className={cn(
                "h-7 px-2 text-xs rounded-lg font-medium border cursor-pointer gap-1 disabled:cursor-not-allowed",
                isPeekingCurrent
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
              title={
                canPeekCurrent
                  ? "Hiện mờ toàn bộ chữ cái của từ đang gõ (tối đa 3 từ khác nhau mỗi câu)"
                  : "Đã dùng hết 3 lượt soi từ cho câu này"
              }
            >
              <Eye className="size-3" />
              <span className="text-[11px]">
                {isPeekingCurrent
                  ? `Đang soi (${remainingPeeks}/${MAX_PEEKS_PER_SENTENCE})`
                  : !canPeekCurrent
                    ? `Hết lượt soi (0/${MAX_PEEKS_PER_SENTENCE})`
                    : `Soi từ (${remainingPeeks}/${MAX_PEEKS_PER_SENTENCE})`}
              </span>
            </Button>
          )}

          {value.trim().length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setActivePeekIndex(null);
                onChange("");
                inputRef.current?.focus();
              }}
              className="h-7 px-2 text-xs rounded-lg font-medium border border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer gap-1"
              title="Xóa nội dung gõ lại từ đầu"
            >
              <RotateCcw className="size-3" />
              <span className="hidden sm:inline text-[11px]">Gõ lại</span>
            </Button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 min-h-[140px] flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 select-none leading-relaxed">
          {tokens.map((token, tIdx) => (
            <WordCapsule
              key={tIdx}
              token={token}
              totalWords={totalWords}
              mode={mode}
              typedWord={userWords[tIdx] || ""}
              isPast={tIdx < activeWordIndex}
              isActive={tIdx === activeWordIndex}
              isFocused={isFocused}
              isPeeking={isPeekingCurrent && tIdx === activeWordIndex}
              hintLevel={hintLevel}
              onRewind={() => handleRewindToWord(tIdx)}
            />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/50 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            {!isAllMatched && activeToken && activeWordIndex < totalWords ? (
              <span className="flex items-center gap-1.5 flex-wrap">
                <span className="size-2 rounded-full bg-primary animate-ping shrink-0" />
                <span>
                  Đang gõ từ <strong>#{activeWordIndex + 1}</strong>: gồm{" "}
                  <strong>{activeToken.length}</strong> chữ cái
                </span>

                {showLetterBoundariesHint && (
                  <span className="text-primary italic ml-1">
                    (Bắt đầu bằng &ldquo;{activeToken.coreWord[0]}&rdquo;
                    {((mode === "writing" && hintLevel === 3) ||
                      (mode === "dictation" && hintLevel === 3)) &&
                      activeToken.length > 2 && (
                        <>, kết thúc bằng &ldquo;{activeToken.coreWord.slice(-1)}&rdquo;</>
                      )}
                    )
                  </span>
                )}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3 sm:ml-auto">
            {!isAllMatched ? (
              <span className="hidden sm:inline text-xs text-muted-foreground/75 font-medium">
                Độ dài câu: <strong>{totalWords}</strong> từ •{" "}
                <strong>{totalLetters}</strong> ký tự
              </span>
            ) : (
              onNext && (
                <Button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNext();
                  }}
                  size="sm"
                  className="h-8 px-4 gap-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer ml-auto"
                >
                  <span>
                    {isLastSentence ? "Hoàn thành bài luyện 🏆" : "Câu tiếp theo"}
                  </span>
                  <ArrowRight className="size-3.5" />
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface WordCapsuleProps {
  token: ParsedWordToken;
  totalWords: number;
  mode: MatchingMaskMode;
  typedWord: string;
  isPast: boolean;
  isActive: boolean;
  isFocused: boolean;
  isPeeking: boolean;
  hintLevel: HintLevel;
  onRewind: () => void;
}

function renderHintGlyph(
  hint: string | null,
  isPeeking: boolean,
  targetChar: string
) {
  if (isPeeking) {
    return (
      <span className="text-primary/65 font-medium underline decoration-dotted">
        {targetChar}
      </span>
    );
  }
  if (hint) {
    return (
      <span className="text-muted-foreground/50 dark:text-muted-foreground/45 font-normal">
        {hint}
      </span>
    );
  }
  return <span className="text-muted-foreground/35 font-bold">_</span>;
}

function getCapsuleStatus(
  isFullyMatched: boolean,
  isActive: boolean,
  isPast: boolean
): CapsuleStatus {
  if (isFullyMatched) return "matched";
  if (isActive) return "active";
  if (isPast) return "past";
  return "upcoming";
}

function WordCapsule({
  token,
  totalWords,
  mode,
  typedWord,
  isPast,
  isActive,
  isFocused,
  isPeeking,
  hintLevel,
  onRewind,
}: WordCapsuleProps) {
  const isFullyMatched =
    normalizeWord(typedWord) === normalizeWord(token.coreWord);
  const status = getCapsuleStatus(isFullyMatched, isActive, isPast);

  return (
    <span
      onClick={(e) => {
        if (isPast) {
          e.stopPropagation();
          onRewind();
        }
      }}
      className={cn(
        BASE_CAPSULE_CLASS,
        CAPSULE_VARIANTS[status],
        isPast && "cursor-pointer hover:opacity-85"
      )}
    >
      {token.leadingPunct && (
        <span className="opacity-60">{token.leadingPunct}</span>
      )}

      {isFullyMatched ? (
        <span className="flex items-center gap-1 font-mono tracking-wide">
          <span>{token.coreWord}</span>
          <Check className="size-3 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
        </span>
      ) : isActive ? (
        <span className="font-mono tracking-wider inline-flex items-center">
          {Array.from({ length: token.length }).map((_, cIdx) => {
            const targetChar = token.coreWord[cIdx];
            if (targetChar === "-" || targetChar === "'" || targetChar === "\u2019") {
              return (
                <span key={cIdx} className="text-foreground/80 font-bold">
                  {targetChar}
                </span>
              );
            }

            const typedChar = typedWord[cIdx];
            if (typedChar !== undefined) {
              const isCharMatch =
                typedChar.toLowerCase() === targetChar.toLowerCase();
              return (
                <span
                  key={cIdx}
                  className={cn(
                    isCharMatch
                      ? "text-emerald-600 dark:text-emerald-400 font-bold"
                      : "text-rose-500 font-bold underline bg-rose-500/15 rounded-xs"
                  )}
                >
                  {isCharMatch ? targetChar : typedChar}
                </span>
              );
            }

            const isCaretHere = cIdx === typedWord.length && isFocused;
            return (
              <span key={cIdx} className="inline-flex items-center relative">
                {isCaretHere && (
                  <span className="w-0.5 h-3.5 bg-primary animate-pulse inline-block -ml-0.5 mr-0.5 rounded-full" />
                )}
                {renderHintGlyph(
                  getHintChar(token, cIdx, hintLevel, mode, totalWords),
                  isPeeking,
                  targetChar
                )}
              </span>
            );
          })}

          {typedWord.length >= token.length && isFocused && (
            <span className="w-0.5 h-3.5 bg-primary animate-pulse inline-block ml-0.5 rounded-full" />
          )}
        </span>
      ) : isPast ? (
        <span className="flex items-center gap-1 font-mono text-xs">
          <span>{typedWord || "..."}</span>
          <AlertCircle className="size-3 text-amber-500 shrink-0" />
        </span>
      ) : (
        <span className="font-mono tracking-wider text-muted-foreground/50 inline-flex items-center">
          {Array.from({ length: token.length }).map((_, cIdx) => {
            const targetChar = token.coreWord[cIdx];
            if (targetChar === "-" || targetChar === "'" || targetChar === "\u2019") {
              return <React.Fragment key={cIdx}>{targetChar}</React.Fragment>;
            }
            return (
              <React.Fragment key={cIdx}>
                {renderHintGlyph(
                  getHintChar(token, cIdx, hintLevel, mode, totalWords),
                  false,
                  targetChar
                )}
              </React.Fragment>
            );
          })}
        </span>
      )}

      {token.trailingPunct && (
        <span className="opacity-70 font-sans font-normal">
          {token.trailingPunct}
        </span>
      )}
    </span>
  );
}
