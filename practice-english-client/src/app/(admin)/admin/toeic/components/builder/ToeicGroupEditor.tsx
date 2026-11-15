"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, FileJson, Play, Plus, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ToeicPartNumber } from "@/types/toeic";
import {
  UpsertToeicGroupDto,
  UpsertToeicQuestionDto,
} from "@/types/toeic-dto";
import {
  createDefaultQuestion,
  getPartMeta,
  MAX_PASSAGES_PER_GROUP,
  ToeicMediaKind,
} from "./toeic-builder-utils";
import { DeferredMediaPicker } from "./DeferredMediaPicker";
import { GroupJsonImportDialog } from "./GroupJsonImportDialog";
import { GroupVocabularyEditor } from "./GroupVocabularyEditor";
import { PassageHtmlEditor } from "./PassageHtmlEditor";
import { ToeicExamPreviewPane } from "./ToeicExamPreviewPane";
import { EvidenceOption, ToeicQuestionCard } from "./ToeicQuestionCard";

interface ToeicGroupEditorProps {
  group: UpsertToeicGroupDto;
  partQuestionCount: number;
  examDurationMinutes: number;
  pendingFiles: Record<string, File>;
  isStructureLocked?: boolean;
  onRegisterPendingFile: (
    blobUrl: string,
    file: File,
    previousUrl?: string | null
  ) => void;
  onRemovePendingFile: (url?: string | null) => void;
  onChange: (updated: UpsertToeicGroupDto, shouldRenumber?: boolean) => void;
  onDeleteGroup: () => void;
}

export const ToeicGroupEditor = memo(function ToeicGroupEditor({
  group,
  partQuestionCount,
  examDurationMinutes,
  pendingFiles,
  isStructureLocked = false,
  onRegisterPendingFile,
  onRemovePendingFile,
  onChange,
  onDeleteGroup,
}: ToeicGroupEditorProps) {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const groupRef = useRef(group);
  useEffect(() => {
    groupRef.current = group;
  }, [group]);

  const meta = getPartMeta(group.partNumber);
  const passages = useMemo(() => group.passages ?? [], [group.passages]);
  const transcriptSentences = useMemo(
    () => group.transcriptSentences ?? [],
    [group.transcriptSentences]
  );

  const availableEvidences = useMemo<EvidenceOption[]>(() => {
    const items: EvidenceOption[] = [];
    const seen = new Set<string>();

    transcriptSentences.forEach((s, idx) => {
      if (s.id && !seen.has(s.id)) {
        seen.add(s.id);
        items.push({
          id: s.id,
          preview: `#${idx + 1} ${s.speaker ? `${s.speaker}: ` : ""}${
            s.englishText || "(Chưa nhập nội dung)"
          }`,
        });
      }
    });

    const evRegex = /data-ev=["']([^"']+)["'][^>]*>([\s\S]*?)<\/[a-z0-9]+>/gi;
    passages.forEach((p, pIdx) => {
      const html = p.htmlContent ?? "";
      let match: RegExpExecArray | null;
      while ((match = evRegex.exec(html)) !== null) {
        const evId = match[1].trim();
        const plainText = match[2].replace(/<[^>]+>/g, "").trim();
        if (evId && !seen.has(evId)) {
          seen.add(evId);
          items.push({
            id: evId,
            preview: `Doc ${pIdx + 1} (${evId}): ${plainText || "..."}`,
          });
        }
      }

      p.bilingualSentences?.forEach((s) => {
        if (s.id && !seen.has(s.id)) {
          seen.add(s.id);
          items.push({
            id: s.id,
            preview: `Doc ${pIdx + 1}: ${s.englishText}`,
          });
        }
      });
    });

    return items;
  }, [transcriptSentences, passages]);

  const updateQuestion = useCallback(
    (
      qIndex: number,
      updater: (prev: UpsertToeicQuestionDto) => UpsertToeicQuestionDto
    ) => {
      const current = groupRef.current;
      const nextQuestions = current.questions.map((q, idx) =>
        idx === qIndex ? updater(q) : q
      );
      onChange({ ...current, questions: nextQuestions }, false);
    },
    [onChange]
  );

  const toggleEvidenceForQuestion = useCallback(
    (qIndex: number, evId: string) => {
      updateQuestion(qIndex, (q) => {
        const exists = q.evidenceSentenceIds.includes(evId);
        return {
          ...q,
          evidenceSentenceIds: exists
            ? q.evidenceSentenceIds.filter((id) => id !== evId)
            : [...q.evidenceSentenceIds, evId],
        };
      });
    },
    [updateQuestion]
  );

  const isPartFull = partQuestionCount >= meta.targetQuestions;

  const handleAddQuestion = () => {
    if (isPartFull) {
      toast.warning(
        `Part ${meta.partNumber} đã đủ ${meta.targetQuestions}/${meta.targetQuestions} câu theo quy định.`
      );
      return;
    }
    const maxNum = group.questions.reduce(
      (max, q) => Math.max(max, q.questionNumber),
      meta.startQuestion - 1
    );
    onChange(
      {
        ...group,
        questions: [
          ...group.questions,
          createDefaultQuestion(maxNum + 1, group.partNumber),
        ],
      },
      true
    );
  };

  const handleMoveQuestion = useCallback(
    (qIndex: number, direction: -1 | 1) => {
      const current = groupRef.current;
      const targetIndex = qIndex + direction;
      if (targetIndex < 0 || targetIndex >= current.questions.length) return;
      const next = [...current.questions];
      const [moved] = next.splice(qIndex, 1);
      next.splice(targetIndex, 0, moved);
      onChange({ ...current, questions: next }, true);
    },
    [onChange]
  );

  const handleRemoveQuestion = useCallback(
    (qIndex: number) => {
      const current = groupRef.current;
      if (current.questions.length <= 1) return;
      onChange(
        {
          ...current,
          questions: current.questions.filter((_, idx) => idx !== qIndex),
        },
        true
      );
    },
    [onChange]
  );

  const handleAddPassage = () => {
    const nextIdx = passages.length + 1;
    onChange({
      ...group,
      passages: [
        ...passages,
        {
          id: `p-${group.groupCode}-${nextIdx}-${Date.now().toString(36).slice(-3)}`,
          passageIndex: nextIdx,
          title: `Document ${nextIdx}`,
          content: "",
          htmlContent: "",
          htmlContentVi: "",
          imageUrl: null,
          imageAlt: null,
          evidenceRegions: [],
          bilingualSentences: [],
        },
      ],
    });
  };

  const handleAddTranscriptLine = () => {
    const nextIdx = transcriptSentences.length + 1;
    onChange({
      ...group,
      transcriptSentences: [
        ...transcriptSentences,
        {
          id: `s-${group.groupCode}-${nextIdx}`,
          orderIndex: nextIdx,
          speaker:
            meta.partNumber === ToeicPartNumber.Part3 ? "Speaker A" : "Narrator",
          englishText: "",
          vietnameseText: "",
        },
      ],
    });
  };

  const handleChangeVocabularies = useCallback(
    (next: UpsertToeicGroupDto["targetVocabularies"]) => {
      onChange({ ...groupRef.current, targetVocabularies: next });
    },
    [onChange]
  );

  const questionRangeLabel =
    group.questions.length === 1
      ? `Câu ${group.questions[0].questionNumber}`
      : `Câu ${group.questions[0]?.questionNumber ?? "?"} - ${
          group.questions[group.questions.length - 1]?.questionNumber ?? "?"
        }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/60">
        <h3 className="text-lg font-bold text-foreground">
          {meta.label} • {questionRangeLabel}
        </h3>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsReviewOpen(true)}
            className="rounded-xl gap-1.5 text-sm cursor-pointer"
          >
            <Eye className="size-4" />
            <span>Xem nhanh</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsImportOpen(true)}
            className="rounded-xl gap-1.5 text-sm cursor-pointer"
          >
            <FileJson className="size-4" />
            <span>Import JSON</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isStructureLocked}
            title={
              isStructureLocked
                ? "Đề đã có người làm, không thể xóa nhóm câu hỏi"
                : undefined
            }
            onClick={onDeleteGroup}
            className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl gap-1.5 text-sm cursor-pointer"
          >
            <Trash2 className="size-4" />
            <span>Xóa nhóm này</span>
          </Button>
        </div>
      </div>

      {(meta.hasAudio || meta.hasImage || meta.hasPassages) && (
        <div className="space-y-4">
          <h4 className="text-base font-bold text-foreground">
            Ngữ cảnh & Tài liệu đi kèm
          </h4>

          {meta.hasAudio && (
            <DeferredMediaPicker
              kind={ToeicMediaKind.Audio}
              label="Audio cho nhóm câu hỏi"
              value={group.audioUrl}
              pendingFileName={
                group.audioUrl ? pendingFiles[group.audioUrl]?.name : undefined
              }
              pendingFileSize={
                group.audioUrl ? pendingFiles[group.audioUrl]?.size : undefined
              }
              onSelectFile={(blobUrl, file) => {
                onRegisterPendingFile(blobUrl, file, group.audioUrl);
                onChange({ ...group, audioUrl: blobUrl });
              }}
              onClear={() => {
                onRemovePendingFile(group.audioUrl);
                onChange({ ...group, audioUrl: null });
              }}
            />
          )}

          {meta.hasImage && (
            <div className="space-y-2.5">
              <DeferredMediaPicker
                kind={ToeicMediaKind.Image}
                label="Hình ảnh / Biểu đồ đề bài"
                value={group.imageUrl}
                pendingFileName={
                  group.imageUrl ? pendingFiles[group.imageUrl]?.name : undefined
                }
                pendingFileSize={
                  group.imageUrl ? pendingFiles[group.imageUrl]?.size : undefined
                }
                onSelectFile={(blobUrl, file) => {
                  onRegisterPendingFile(blobUrl, file, group.imageUrl);
                  onChange({ ...group, imageUrl: blobUrl });
                }}
                onClear={() => {
                  onRemovePendingFile(group.imageUrl);
                  onChange({ ...group, imageUrl: null, imageAlt: "" });
                }}
              />

              {group.imageUrl && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    Mô tả ảnh (Alt text)
                  </label>
                  <Input
                    value={group.imageAlt ?? ""}
                    onChange={(e) =>
                      onChange({ ...group, imageAlt: e.target.value })
                    }
                    placeholder="Mô tả ngắn nội dung ảnh"
                    className="rounded-xl h-9 text-sm bg-background"
                  />
                </div>
              )}
            </div>
          )}

          {meta.hasPassages && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Đoạn văn / Tài liệu ({passages.length})
                </span>
                {passages.length < MAX_PASSAGES_PER_GROUP && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddPassage}
                    className="h-8 rounded-xl text-xs gap-1 cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>Thêm tài liệu (Double/Triple)</span>
                  </Button>
                )}
              </div>

              {passages.map((passage, pIdx) => (
                <div
                  key={passage.id}
                  className={cn("space-y-3", pIdx > 0 && "pt-4")}
                >
                  {passages.length > 1 && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Tài liệu #{pIdx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onChange({
                            ...group,
                            passages: passages.filter((_, idx) => idx !== pIdx),
                          })
                        }
                        className="h-7 px-2 rounded-lg text-xs text-muted-foreground hover:text-destructive gap-1 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Xóa</span>
                      </Button>
                    </div>
                  )}

                  <DeferredMediaPicker
                    kind={ToeicMediaKind.Image}
                    label="Ảnh đính kèm tài liệu (tùy chọn)"
                    value={passage.imageUrl}
                    pendingFileName={
                      passage.imageUrl
                        ? pendingFiles[passage.imageUrl]?.name
                        : undefined
                    }
                    pendingFileSize={
                      passage.imageUrl
                        ? pendingFiles[passage.imageUrl]?.size
                        : undefined
                    }
                    onSelectFile={(blobUrl, file) => {
                      onRegisterPendingFile(blobUrl, file, passage.imageUrl);
                      const next = passages.map((p, idx) =>
                        idx === pIdx ? { ...p, imageUrl: blobUrl } : p
                      );
                      onChange({ ...group, passages: next });
                    }}
                    onClear={() => {
                      onRemovePendingFile(passage.imageUrl);
                      const next = passages.map((p, idx) =>
                        idx === pIdx ? { ...p, imageUrl: null } : p
                      );
                      onChange({ ...group, passages: next });
                    }}
                  />

                  <PassageHtmlEditor
                    htmlEn={passage.htmlContent ?? passage.content ?? ""}
                    htmlVi={passage.htmlContentVi ?? ""}
                    onChangeEn={(val) => {
                      const next = passages.map((p, idx) =>
                        idx === pIdx
                          ? { ...p, htmlContent: val, content: val }
                          : p
                      );
                      onChange({ ...group, passages: next });
                    }}
                    onChangeVi={(val) => {
                      const next = passages.map((p, idx) =>
                        idx === pIdx ? { ...p, htmlContentVi: val } : p
                      );
                      onChange({ ...group, passages: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {meta.hasTranscript && (
            <TranscriptSentenceEditor
              audioUrl={group.audioUrl}
              sentences={transcriptSentences}
              onAddLine={handleAddTranscriptLine}
              onChangeSentences={(next) =>
                onChange({ ...group, transcriptSentences: next })
              }
            />
          )}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-bold text-foreground">
            Câu hỏi trong nhóm ({group.questions.length})
          </h4>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPartFull || isStructureLocked}
            onClick={handleAddQuestion}
            title={
              isStructureLocked
                ? "Đề đã có người làm, không thể thêm câu hỏi"
                : isPartFull
                  ? `Part ${meta.partNumber} đã đủ ${meta.targetQuestions} câu`
                  : undefined
            }
            className="h-9 rounded-xl text-sm gap-1.5 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Thêm câu hỏi</span>
          </Button>
        </div>

        {group.questions.map((question, qIndex) => (
          <ToeicQuestionCard
            key={`${group.groupCode}-q-${question.questionNumber}`}
            question={question}
            qIndex={qIndex}
            totalQuestions={group.questions.length}
            partNumber={group.partNumber}
            availableEvidences={availableEvidences}
            isStructureLocked={isStructureLocked}
            onUpdateQuestion={updateQuestion}
            onMoveQuestion={handleMoveQuestion}
            onRemoveQuestion={handleRemoveQuestion}
            onToggleEvidence={toggleEvidenceForQuestion}
          />
        ))}
      </div>

      <GroupVocabularyEditor
        vocabularies={group.targetVocabularies ?? []}
        onChange={handleChangeVocabularies}
      />

      <GroupJsonImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        group={group}
        onApply={(imported) => onChange(imported, true)}
      />

      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[88vh] overflow-y-auto p-6 sm:p-7 rounded-3xl gap-4">
          <DialogHeader className="gap-1.5 pb-3 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Eye className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-foreground">
                  Xem nhanh • {meta.label} ({questionRangeLabel})
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Kiểm tra nhanh nội dung, đáp án, giải thích Markdown và dẫn chứng của nhóm câu hỏi này.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {isReviewOpen && (
            <ToeicExamPreviewPane
              title={meta.label}
              durationMinutes={examDurationMinutes}
              groups={[group]}
              compactSingleGroup
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
});

interface TranscriptSentenceEditorProps {
  audioUrl?: string | null;
  sentences: NonNullable<UpsertToeicGroupDto["transcriptSentences"]>;
  onAddLine: () => void;
  onChangeSentences: (
    next: NonNullable<UpsertToeicGroupDto["transcriptSentences"]>
  ) => void;
}

function parseOptionalSeconds(raw: string): number | null {
  if (raw.trim() === "") return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100) / 100;
}

function TranscriptSentenceEditor({
  audioUrl,
  sentences,
  onAddLine,
  onChangeSentences,
}: TranscriptSentenceEditorProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingSentenceId, setPlayingSentenceId] = useState<string | null>(null);

  const activeSentence = useMemo(
    () => sentences.find((s) => s.id === playingSentenceId) ?? null,
    [sentences, playingSentenceId]
  );

  // Poll playback position at 50ms so segment preview stops accurately at endSeconds
  useEffect(() => {
    if (!playingSentenceId || !activeSentence) return;
    const endSec = activeSentence.endSeconds;
    const startSec = activeSentence.startSeconds ?? 0;
    if (endSec == null || endSec <= startSec) return;

    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio || audio.paused) return;
      if (audio.currentTime >= endSec) {
        audio.pause();
        setPlayingSentenceId(null);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [playingSentenceId, activeSentence]);

  const handleTogglePlaySentence = (
    line: NonNullable<UpsertToeicGroupDto["transcriptSentences"]>[number]
  ) => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;

    if (playingSentenceId === line.id) {
      audio.pause();
      setPlayingSentenceId(null);
      return;
    }

    const start = Math.max(0, line.startSeconds ?? 0);
    if (line.endSeconds != null && line.endSeconds <= start) {
      toast.warning("Giây kết thúc phải lớn hơn giây bắt đầu.");
      return;
    }

    audio.currentTime = start;
    setPlayingSentenceId(line.id);
    audio.play().catch(() => {
      setPlayingSentenceId(null);
      toast.error("Không thể phát đoạn audio này.");
    });
  };

  const updateSentence = (
    index: number,
    patch: Partial<NonNullable<UpsertToeicGroupDto["transcriptSentences"]>[number]>
  ) => {
    onChangeSentences(
      sentences.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  return (
    <div className="space-y-2.5 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">
          Transcript song ngữ ({sentences.length} câu)
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddLine}
          className="h-8 rounded-xl text-xs gap-1 cursor-pointer"
        >
          <Plus className="size-3.5" />
          <span>Thêm lời thoại</span>
        </Button>
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          controls
          preload="metadata"
          onEnded={() => setPlayingSentenceId(null)}
          onPause={() => setPlayingSentenceId(null)}
          className="w-full h-9"
        />
      )}

      {sentences.map((line, lIdx) => {
        const isPlaying = playingSentenceId === line.id;
        return (
          <div
            key={line.id}
            className="grid grid-cols-1 lg:grid-cols-[100px_1fr_1fr_84px_84px_32px_32px] gap-2 items-center bg-background rounded-xl border border-border/70 p-2.5"
          >
            <Input
              value={line.speaker ?? ""}
              onChange={(e) => updateSentence(lIdx, { speaker: e.target.value })}
              placeholder="Speaker"
              className="h-8 rounded-lg text-xs"
            />
            <Input
              value={line.englishText}
              onChange={(e) =>
                updateSentence(lIdx, { englishText: e.target.value })
              }
              placeholder="Câu tiếng Anh..."
              className="h-8 rounded-lg text-xs"
            />
            <Input
              value={line.vietnameseText}
              onChange={(e) =>
                updateSentence(lIdx, { vietnameseText: e.target.value })
              }
              placeholder="Dịch tiếng Việt..."
              className="h-8 rounded-lg text-xs"
            />
            <Input
              type="number"
              step="0.01"
              min="0"
              value={line.startSeconds ?? ""}
              onChange={(e) =>
                updateSentence(lIdx, {
                  startSeconds: parseOptionalSeconds(e.target.value),
                })
              }
              placeholder="Bắt đầu (s)"
              title="Giây bắt đầu"
              aria-label="Giây bắt đầu"
              className="h-8 rounded-lg text-xs tabular-nums"
            />
            <Input
              type="number"
              step="0.01"
              min="0"
              value={line.endSeconds ?? ""}
              onChange={(e) =>
                updateSentence(lIdx, {
                  endSeconds: parseOptionalSeconds(e.target.value),
                })
              }
              placeholder="Kết thúc (s)"
              title="Giây kết thúc"
              aria-label="Giây kết thúc"
              className="h-8 rounded-lg text-xs tabular-nums"
            />
            <Button
              type="button"
              variant={isPlaying ? "default" : "outline"}
              size="icon"
              disabled={!audioUrl}
              onClick={() => handleTogglePlaySentence(line)}
              title={
                !audioUrl
                  ? "Chưa có file audio"
                  : isPlaying
                    ? "Dừng nghe thử"
                    : "Nghe thử đoạn câu này"
              }
              aria-label={isPlaying ? "Dừng nghe thử" : "Nghe thử đoạn câu này"}
              className={cn(
                "size-8 rounded-lg cursor-pointer",
                !isPlaying && "text-foreground"
              )}
            >
              {isPlaying ? (
                <Square className="size-3.5 fill-current" />
              ) : (
                <Play className="size-3.5" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                onChangeSentences(sentences.filter((_, idx) => idx !== lIdx))
              }
              aria-label="Xóa lời thoại"
              className="size-8 rounded-lg text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
