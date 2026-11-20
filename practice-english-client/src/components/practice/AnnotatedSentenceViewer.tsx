"use client";

import { useState, useMemo } from "react";
import { SentenceIssue } from "@/types/practice";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { CheckCircle2, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnnotatedSentenceViewerProps {
  text: string;
  issues?: SentenceIssue[];
  hideEmptyMessage?: boolean;
  showOnlySelectedIssue?: boolean;
}

interface TextSegment {
  text: string;
  issue?: SentenceIssue;
  issueIndex?: number;
  index: number;
}

interface Match {
  start: number;
  end: number;
  issue: SentenceIssue;
  issueIndex: number;
}

export function AnnotatedSentenceViewer({
  text,
  issues = [],
  hideEmptyMessage = false,
  showOnlySelectedIssue = false,
}: AnnotatedSentenceViewerProps) {
  const [selectedIssueIndex, setSelectedIssueIndex] = useState<number | null>(
    null,
  );
  const [showInlineCorrection, setShowInlineCorrection] = useState(false);

  const segments = useMemo<TextSegment[]>(() => {
    if (!issues || issues.length === 0 || !text) {
      return [{ text, index: 0 }];
    }

    const matches: Match[] = [];

    issues.forEach((issue, issueIndex) => {
      if (!issue.originalText) return;
      const lowerText = text.toLowerCase();
      const lowerTarget = issue.originalText.toLowerCase();
      let pos = lowerText.indexOf(lowerTarget);

      while (pos !== -1) {
        const isOverlap = matches.some(
          (m) =>
            (pos >= m.start && pos < m.end) ||
            (pos + issue.originalText.length > m.start && pos < m.end),
        );

        if (!isOverlap) {
          matches.push({
            start: pos,
            end: pos + issue.originalText.length,
            issue,
            issueIndex,
          });
          break;
        }
        pos = lowerText.indexOf(lowerTarget, pos + 1);
      }
    });

    matches.sort((a, b) => a.start - b.start);

    const result: TextSegment[] = [];
    let currentPos = 0;

    matches.forEach((m) => {
      if (m.start > currentPos) {
        result.push({
          text: text.slice(currentPos, m.start),
          index: currentPos,
        });
      }
      result.push({
        text: text.slice(m.start, m.end),
        issue: m.issue,
        issueIndex: m.issueIndex,
        index: m.start,
      });
      currentPos = m.end;
    });

    if (currentPos < text.length) {
      result.push({
        text: text.slice(currentPos),
        index: currentPos,
      });
    }

    return result;
  }, [text, issues]);

  // Style gạch chân theo loại lỗi
  const getIssueStyle = (type: SentenceIssue["type"]) => {
    switch (type) {
      case "grammar":
      case "spelling":
        return "underline decoration-wavy decoration-destructive/80 text-destructive font-semibold bg-destructive/10 px-1 py-0.5 rounded cursor-pointer transition-all hover:bg-destructive/20";
      case "vocabulary":
        return "underline decoration-wavy decoration-amber-500/80 text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10 px-1 py-0.5 rounded cursor-pointer transition-all hover:bg-amber-500/20";
      case "punctuation":
      default:
        return "underline decoration-wavy decoration-blue-500/80 text-blue-600 dark:text-blue-400 font-semibold bg-blue-500/10 px-1 py-0.5 rounded cursor-pointer transition-all hover:bg-blue-500/20";
    }
  };

  const getTypeBadge = (type: SentenceIssue["type"]) => {
    switch (type) {
      case "grammar":
        return (
          <Badge
            variant="destructive"
            className="text-xs px-2 py-0.5 font-medium"
          >
            Ngữ pháp
          </Badge>
        );
      case "spelling":
        return (
          <Badge
            variant="destructive"
            className="text-xs px-2 py-0.5 font-medium"
          >
            Chính tả
          </Badge>
        );
      case "vocabulary":
        return (
          <Badge
            variant="secondary"
            className="text-xs bg-amber-500/15 text-amber-700 dark:text-amber-400 px-2 py-0.5 font-medium border-transparent"
          >
            Từ vựng
          </Badge>
        );
      case "punctuation":
      default:
        return (
          <Badge
            variant="secondary"
            className="text-xs bg-blue-500/15 text-blue-600 dark:text-blue-400 px-2 py-0.5 font-medium border-transparent"
          >
            Dấu câu
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-3">
      {issues.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-destructive" />
              Ngữ pháp / Chính tả
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-amber-500" />
              Từ vựng
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-blue-500" />
              Dấu câu
            </span>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground/90 cursor-pointer select-none">
            <Switch
              size="sm"
              checked={showInlineCorrection}
              onCheckedChange={setShowInlineCorrection}
              aria-label="Hiện sửa trực tiếp trong bài viết"
            />
            <span>Hiện sửa trực tiếp</span>
          </label>
        </div>
      )}

      <div className="text-base sm:text-lg font-medium text-foreground bg-muted/30 p-4 sm:p-5 rounded-xl border border-border/60 leading-relaxed whitespace-pre-wrap">
        {segments.map((seg, idx) => {
          if (!seg.issue) {
            return <span key={idx}>{seg.text}</span>;
          }

          const issue = seg.issue;
          const isSelected = selectedIssueIndex === seg.issueIndex;

          if (showInlineCorrection) {
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedIssueIndex(
                    isSelected ? null : (seg.issueIndex ?? null),
                  )
                }
                className={cn(
                  "inline text-left align-baseline rounded px-1 py-0.5 mx-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isSelected
                    ? "bg-primary/10 ring-2 ring-primary/50"
                    : "hover:bg-muted/70",
                )}
                title="Nhấp để xem giải thích chi tiết"
              >
                <del className="line-through decoration-destructive/80 text-destructive/80 font-normal">
                  {seg.text}
                </del>
                {issue.correction && (
                  <>
                    {" "}
                    <ins className="no-underline font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/12 px-1 py-0.5 rounded">
                      {issue.correction}
                    </ins>
                  </>
                )}
              </button>
            );
          }

          return (
            <button
              key={idx}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                setSelectedIssueIndex(
                  isSelected ? null : (seg.issueIndex ?? null),
                )
              }
              className={cn(
                "inline text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                getIssueStyle(issue.type),
                isSelected && "ring-2 ring-primary/60 shadow-xs",
              )}
              title="Nhấp để xem chi tiết lỗi"
            >
              {seg.text}
            </button>
          );
        })}
      </div>

      {/* Danh sách lỗi: Nếu showOnlySelectedIssue = true thì chỉ hiển thị lỗi khi người dùng click vào từ gạch chân */}
      {issues.length > 0 ? (
        showOnlySelectedIssue ? (
          selectedIssueIndex !== null && issues[selectedIssueIndex] ? (
            <div className="space-y-2 animate-in fade-in-50 duration-200">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Chi tiết lỗi ({selectedIssueIndex + 1}/{issues.length})
                </span>
                <div className="flex items-center gap-2">
                  {issues.length > 1 && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIssueIndex(
                            (selectedIssueIndex - 1 + issues.length) %
                              issues.length,
                          )
                        }
                        className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                        aria-label="Lỗi trước"
                      >
                        <ChevronLeft className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIssueIndex(
                            (selectedIssueIndex + 1) % issues.length,
                          )
                        }
                        className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                        aria-label="Lỗi tiếp theo"
                      >
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedIssueIndex(null)}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer underline underline-offset-2"
                  >
                    Đóng
                  </button>
                </div>
              </div>

              {(() => {
                const issue = issues[selectedIssueIndex];
                return (
                  <div className="rounded-xl border border-primary/50 bg-primary/5 p-4 space-y-2 ring-2 ring-primary/30 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-base font-semibold">
                        <span className="line-through text-destructive bg-destructive/10 px-2.5 py-0.5 rounded">
                          {issue.originalText}
                        </span>
                        <ArrowRight className="size-4 text-muted-foreground shrink-0" />
                        <span className="text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded font-bold">
                          {issue.correction}
                        </span>
                      </div>
                      {getTypeBadge(issue.type)}
                    </div>
                    <p className="text-foreground/90 leading-relaxed text-sm">
                      {issue.explanation}
                    </p>
                  </div>
                );
              })()}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic px-1">
              * Nhấp vào bất kỳ từ nào được gạch chân ở trên để xem chi tiết lỗi và cách sửa.
            </p>
          )
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Điểm cần khắc phục ({issues.length}):
              </span>
              {selectedIssueIndex !== null && (
                <button
                  onClick={() => setSelectedIssueIndex(null)}
                  className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer underline underline-offset-2"
                >
                  Bỏ chọn
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              {issues.map((issue, i) => {
                const isSelected = selectedIssueIndex === i;

                return (
                  <div
                    key={i}
                    onClick={() => setSelectedIssueIndex(isSelected ? null : i)}
                    className={cn(
                      "rounded-xl border p-3 space-y-1.5 transition-all cursor-pointer",
                      isSelected
                        ? "border-primary/50 bg-primary/5 ring-2 ring-primary/30 shadow-2xs"
                        : "border-border/60 bg-card hover:bg-muted/40 hover:border-border",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <span className="line-through text-destructive bg-destructive/10 px-2 py-0.5 rounded">
                          {issue.originalText}
                        </span>
                        <ArrowRight className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded font-bold">
                          {issue.correction}
                        </span>
                      </div>
                      {getTypeBadge(issue.type)}
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-xs sm:text-sm">
                      {issue.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )
      ) : !hideEmptyMessage ? (
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>Bài viết không có lỗi ngữ pháp hoặc chính tả đáng chú ý.</span>
        </div>
      ) : null}
    </div>
  );
}
