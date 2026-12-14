"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import {
  Loader2,
  Volume2,
  ExternalLink,
  Copy,
  Check,
  ClipboardPaste,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PersonalDeckPicker,
  rememberLastUsedPersonalDeck,
  usePersonalDeckSelection,
} from "@/components/decks/dialogs/PersonalDeckPicker";
import { deckService } from "@/services/deck-service";
import { deckKeys } from "@/app/(main)/decks/hooks/useDecksDashboard";
import {
  CefrLevel,
  PartOfSpeech,
  CreateVocabularyPayload,
  VocabularyItem,
} from "@/types/vocabulary";
import {
  PART_OF_SPEECH_MAP,
  getPartOfSpeechLabel,
  parseVocabularyJson,
  buildAiVocabPrompt,
} from "@/lib/vocabulary-json-helpers";
import {
  lookupEnglishWord,
  MeaningItem,
  WordLookupResult,
} from "@/lib/dictionary";
import { speakWord, stopSpeech } from "@/lib/speech";
import { cn } from "@/lib/utils";

export interface QuickAddWordToDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialWord?: string;
  initialExample?: string;
  defaultNewDeckTitle?: string;
  onSuccess?: (targetDeckId: string, word: string) => void;
}

type ModalTab = "manual" | "ai-helper";

interface QuickWordFormState {
  word: string;
  vietnameseMeaning: string;
  phonetic: string;
  partOfSpeech: PartOfSpeech;
  example: string;
}

type EditableFieldKey = keyof QuickWordFormState;

function buildInitialForm(
  initialWord?: string,
  initialExample?: string
): QuickWordFormState {
  return {
    word: initialWord?.trim() ?? "",
    vietnameseMeaning: "",
    phonetic: "",
    partOfSpeech: PartOfSpeech.Noun,
    example: initialExample?.trim() ?? "",
  };
}

function toManualPayload(form: QuickWordFormState): CreateVocabularyPayload {
  return {
    word: form.word.trim(),
    phonetic: form.phonetic.trim() || null,
    partOfSpeech: form.partOfSpeech,
    cefrLevel: CefrLevel.B1,
    vietnameseMeaning: form.vietnameseMeaning.trim(),
    englishDefinition: null,
    example: form.example.trim() || null,
    exampleVi: null,
    collocations: [],
    mnemonic: null,
  };
}

function toFullPayload(item: VocabularyItem): CreateVocabularyPayload {
  return {
    word: item.word.trim(),
    phonetic: item.phonetic?.trim() || null,
    partOfSpeech: item.partOfSpeech,
    cefrLevel: item.cefrLevel,
    vietnameseMeaning: item.vietnameseMeaning.trim(),
    englishDefinition: item.englishDefinition?.trim() || null,
    example: item.example?.trim() || null,
    exampleVi: item.exampleVi?.trim() || null,
    collocations: item.collocations ?? [],
    mnemonic: item.mnemonic?.trim() || null,
  };
}

interface QuickAddWordFormProps {
  initialWord?: string;
  initialExample?: string;
  defaultNewDeckTitle: string;
  onClose: () => void;
  onSuccess?: (targetDeckId: string, word: string) => void;
}

function QuickAddWordForm({
  initialWord,
  initialExample,
  defaultNewDeckTitle,
  onClose,
  onSuccess,
}: QuickAddWordFormProps) {
  const queryClient = useQueryClient();
  const deckSelection = usePersonalDeckSelection(true, defaultNewDeckTitle);

  const [activeTab, setActiveTab] = useState<ModalTab>("manual");
  const [form, setForm] = useState<QuickWordFormState>(() =>
    buildInitialForm(initialWord, initialExample)
  );
  const [aiWordsDraft, setAiWordsDraft] = useState<string>(
    () => initialWord?.trim() ?? ""
  );
  const [aiReplyInput, setAiReplyInput] = useState<string>("");

  const [isLookingUp, setIsLookingUp] = useState<boolean>(() =>
    Boolean(initialWord?.trim())
  );
  const [lookupMeanings, setLookupMeanings] = useState<MeaningItem[]>([]);
  const [selectedMeaningIdx, setSelectedMeaningIdx] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const dirtyFieldsRef = useRef<Set<EditableFieldKey>>(new Set());

  const parsedAiResult = useMemo(() => {
    if (!aiReplyInput.trim()) {
      return {
        isValid: false,
        items: [] as VocabularyItem[],
        error: null as string | null,
      };
    }

    const { items, error } = parseVocabularyJson(aiReplyInput);
    if (error || items.length === 0) {
      return {
        isValid: false,
        items: [] as VocabularyItem[],
        error:
          "Chưa đọc được dữ liệu từ vựng. Hãy copy lại toàn bộ khung trả lời mà ChatGPT hoặc Gemini vừa tạo rồi dán lại nhé.",
      };
    }

    const missingMeaning = items.some((item) => !item.vietnameseMeaning.trim());
    if (missingMeaning) {
      return {
        isValid: false,
        items,
        error:
          "Kết quả bị thiếu nghĩa tiếng Việt. Bạn hãy nhờ AI tạo lại đầy đủ nhé.",
      };
    }

    return { isValid: true, items, error: null };
  }, [aiReplyInput]);

  const applyLookupResult = useCallback(
    (result: WordLookupResult, forceOverwrite: boolean) => {
      const dirty = dirtyFieldsRef.current;
      setLookupMeanings(result.meanings ?? []);
      setSelectedMeaningIdx(0);

      const pick = <K extends EditableFieldKey>(
        key: K,
        suggested: QuickWordFormState[K] | undefined,
        current: QuickWordFormState[K]
      ) => {
        if (forceOverwrite && !dirty.has(key)) {
          return suggested ?? current;
        }
        return !dirty.has(key) ? suggested || current : current;
      };

      setForm((prev) => ({
        ...prev,
        phonetic: pick("phonetic", result.phonetic, prev.phonetic),
        partOfSpeech: pick("partOfSpeech", result.partOfSpeech, prev.partOfSpeech),
        vietnameseMeaning: pick(
          "vietnameseMeaning",
          result.vietnameseMeaning,
          prev.vietnameseMeaning
        ),
        example:
          (forceOverwrite && !dirty.has("example")) || !prev.example.trim()
            ? result.example || prev.example
            : prev.example,
      }));
    },
    []
  );

  useEffect(() => {
    const seedWord = initialWord?.trim();
    if (!seedWord) return;

    let cancelled = false;
    lookupEnglishWord(seedWord)
      .then((res) => {
        if (cancelled || dirtyFieldsRef.current.has("word")) return;
        applyLookupResult(res, false);
      })
      .catch(() => {
        // Bỏ qua lỗi tra tự động, giữ form để người dùng tự nhập
      })
      .finally(() => {
        if (!cancelled) setIsLookingUp(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialWord, applyLookupResult]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const updateField = <K extends EditableFieldKey>(
    key: K,
    value: QuickWordFormState[K]
  ) => {
    dirtyFieldsRef.current.add(key);
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === "word" && typeof value === "string") {
      setAiWordsDraft(value.trim());
    }
  };

  const handleManualLookup = async () => {
    const queryWord = form.word.trim();
    if (!queryWord || isLookingUp) return;

    setIsLookingUp(true);
    try {
      const res = await lookupEnglishWord(queryWord);
      applyLookupResult(res, true);
      if (!res.vietnameseMeaning && !res.phonetic) {
        toast.info(
          "Chưa tìm thấy gợi ý cho từ này, bạn có thể tra trên Cambridge / Oxford bên dưới."
        );
      }
    } catch {
      toast.info(
        "Chưa lấy được gợi ý tự động. Bạn có thể tự nhập nghĩa hoặc bấm mở Cambridge / Oxford."
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleSelectMeaning = (meaning: MeaningItem, idx: number) => {
    setSelectedMeaningIdx(idx);
    setForm((prev) => ({
      ...prev,
      partOfSpeech: meaning.partOfSpeech,
      vietnameseMeaning: meaning.vietnameseMeaning || prev.vietnameseMeaning,
      example:
        !prev.example.trim() && meaning.example ? meaning.example : prev.example,
    }));
  };

  const handleSpeak = () => {
    const target = form.word.trim();
    if (!target || isSpeaking) return;
    setIsSpeaking(true);
    speakWord(target).finally(() => setIsSpeaking(false));
  };

  const handleApplySingleAiItemToManual = (item: VocabularyItem) => {
    dirtyFieldsRef.current = new Set<EditableFieldKey>([
      "word",
      "vietnameseMeaning",
      "phonetic",
      "partOfSpeech",
      "example",
    ]);
    setForm({
      word: item.word,
      vietnameseMeaning: item.vietnameseMeaning,
      phonetic: item.phonetic ?? "",
      partOfSpeech: item.partOfSpeech,
      example: item.example ?? "",
    });
    setLookupMeanings([]);
    setActiveTab("manual");
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payloads: CreateVocabularyPayload[] =
        activeTab === "manual"
          ? [toManualPayload(form)]
          : parsedAiResult.items.map(toFullPayload);

      if (payloads.length === 0) {
        throw new Error("Không có từ vựng hợp lệ để lưu.");
      }

      if (activeTab === "manual") {
        if (!payloads[0].word) {
          throw new Error("Vui lòng nhập từ hoặc cụm từ tiếng Anh.");
        }
        if (!payloads[0].vietnameseMeaning) {
          throw new Error("Vui lòng nhập nghĩa tiếng Việt.");
        }
      }

      const { targetDeckId, createdDeckId } =
        await deckSelection.resolveTargetDeckId(
          "Bộ thẻ cá nhân lưu từ bài luyện TOEIC"
        );

      try {
        if (payloads.length === 1) {
          const added = await deckService.addSingleWordToDeck(
            targetDeckId,
            payloads[0]
          );
          return { count: 1, primaryWord: added.word, targetDeckId };
        }

        const addedList = await deckService.addWordsToDeck(targetDeckId, {
          words: payloads,
        });
        return {
          count: addedList.length,
          primaryWord: payloads[0].word,
          targetDeckId,
        };
      } catch (err) {
        if (createdDeckId) {
          await deckService.deleteDeck(createdDeckId).catch(() => {});
        }
        throw err;
      }
    },
    onSuccess: ({ count, primaryWord, targetDeckId }) => {
      rememberLastUsedPersonalDeck(targetDeckId);
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.detail(targetDeckId) });
      toast.success(
        count === 1
          ? `Đã lưu "${primaryWord}" vào bộ thẻ SRS của bạn!`
          : `Đã lưu ${count} từ vựng vào bộ thẻ SRS của bạn!`,
        {
          action: {
            label: "Xem bộ thẻ",
            onClick: () => window.open(`/decks/${targetDeckId}`, "_blank"),
          },
        }
      );
      onSuccess?.(targetDeckId, primaryWord);
      onClose();
    },
    onError: (err: unknown) => {
      if (axios.isAxiosError(err)) return;
      const msg =
        err instanceof Error ? err.message : "Không thể lưu từ vào bộ thẻ.";
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deckSelection.isAuthenticated || saveMutation.isPending) return;
    saveMutation.mutate();
  };

  const trimmedWord = form.word.trim();
  const isContentReady =
    activeTab === "manual"
      ? Boolean(trimmedWord && form.vietnameseMeaning.trim())
      : parsedAiResult.isValid;
  const submitLabel =
    activeTab === "ai-helper" && parsedAiResult.items.length > 1
      ? `Lưu ${parsedAiResult.items.length} từ vào bộ thẻ`
      : "Lưu vào bộ thẻ";

  return (
    <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-5 sm:p-6 gap-3.5">
      <DialogHeader className="space-y-0.5 pr-6">
        <DialogTitle className="text-lg font-bold font-heading">
          Thêm từ vựng
        </DialogTitle>
      </DialogHeader>

      <div
        role="tablist"
        aria-label="Chọn cách thêm từ"
        className="grid grid-cols-2 p-1 rounded-xl bg-muted/70 border border-border/60 text-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "manual"}
          onClick={() => setActiveTab("manual")}
          className={cn(
            "py-1.5 px-3 rounded-lg font-semibold transition-all cursor-pointer",
            activeTab === "manual"
              ? "bg-background text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Tự nhập nghĩa
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "ai-helper"}
          onClick={() => setActiveTab("ai-helper")}
          className={cn(
            "py-1.5 px-3 rounded-lg font-semibold transition-all cursor-pointer",
            activeTab === "ai-helper"
              ? "bg-background text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Nhờ AI soạn giúp
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {activeTab === "manual" ? (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-foreground">
                  Từ / Cụm từ tiếng Anh <span className="text-rose-500">*</span>
                </label>
                {isLookingUp && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-primary">
                    <Loader2 className="size-3 animate-spin" />
                    Đang gợi ý...
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Input
                  value={form.word}
                  onChange={(e) => updateField("word", e.target.value)}
                  placeholder="Ví dụ: enclosed, in accordance with..."
                  className="rounded-xl text-sm font-semibold h-9 flex-1"
                  autoFocus={!initialWord}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleSpeak}
                  disabled={!trimmedWord || isSpeaking}
                  title="Nghe phát âm"
                  className="size-9 rounded-xl shrink-0 cursor-pointer"
                >
                  <Volume2
                    className={cn(
                      "size-4",
                      isSpeaking && "animate-pulse text-primary"
                    )}
                  />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleManualLookup}
                  disabled={!trimmedWord || isLookingUp}
                  title="Điền nhanh nghĩa gợi ý cho từ vừa sửa"
                  className="h-9 px-3 rounded-xl text-xs gap-1.5 shrink-0 cursor-pointer"
                >
                  {isLookingUp ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="size-3.5" />
                  )}
                  <span className="hidden sm:inline">Gợi ý lại</span>
                </Button>
              </div>

              {lookupMeanings.length > 1 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span className="text-[11px] text-muted-foreground">
                    Từ loại:
                  </span>
                  {lookupMeanings.map((m, idx) => (
                    <button
                      key={`${m.partOfSpeech}-${idx}`}
                      type="button"
                      onClick={() => handleSelectMeaning(m, idx)}
                      className={cn(
                        "px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer",
                        selectedMeaningIdx === idx
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/60 text-muted-foreground border-border/70 hover:text-foreground"
                      )}
                    >
                      {getPartOfSpeechLabel(m.partOfSpeech)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Nghĩa tiếng Việt <span className="text-rose-500">*</span>
              </label>
              <Input
                value={form.vietnameseMeaning}
                onChange={(e) => updateField("vietnameseMeaning", e.target.value)}
                placeholder="Ví dụ: được đính kèm, thiết bị cầm tay..."
                className="rounded-xl text-xs h-9"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Phiên âm IPA
                </label>
                <Input
                  value={form.phonetic}
                  onChange={(e) => updateField("phonetic", e.target.value)}
                  placeholder="Dán phiên âm (nếu muốn)..."
                  className="rounded-xl font-mono text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Từ loại
                </label>
                <Select
                  items={PART_OF_SPEECH_MAP}
                  value={form.partOfSpeech}
                  onValueChange={(val) =>
                    val && updateField("partOfSpeech", val as PartOfSpeech)
                  }
                >
                  <SelectTrigger className="w-full rounded-xl text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {Object.values(PartOfSpeech).map((pos) => (
                      <SelectItem key={pos} value={pos}>
                        {PART_OF_SPEECH_MAP[pos]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {trimmedWord && (
              <div className="flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
                <span>Tra nhanh thêm:</span>
                <a
                  href={`https://dictionary.cambridge.org/search/direct/?datasetsearch=english&q=${encodeURIComponent(trimmedWord)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-primary hover:underline font-medium"
                >
                  <span>Cambridge</span>
                  <ExternalLink className="size-2.5" />
                </a>
                <span className="text-border">·</span>
                <a
                  href={`https://www.oxfordlearnersdictionaries.com/search/english/?q=${encodeURIComponent(trimmedWord)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-primary hover:underline font-medium"
                >
                  <span>Oxford</span>
                  <ExternalLink className="size-2.5" />
                </a>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Câu ví dụ{" "}
                <span className="font-normal text-muted-foreground">
                  (tùy chọn)
                </span>
              </label>
              <Textarea
                rows={2}
                value={form.example}
                onChange={(e) => updateField("example", e.target.value)}
                placeholder="Please find the enclosed document for your review."
                className="rounded-xl text-xs resize-none"
              />
            </div>
          </>
        ) : (
          <AiHelperImportTab
            wordsDraft={aiWordsDraft}
            onChangeWordsDraft={setAiWordsDraft}
            example={form.example}
            onChangeReplyInput={setAiReplyInput}
            parsedResult={parsedAiResult}
            onApplySingleToManual={handleApplySingleAiItemToManual}
          />
        )}

        <div className="pt-1 border-t border-border/60">
          <PersonalDeckPicker
            selection={deckSelection}
            disabled={saveMutation.isPending}
            newDeckPlaceholder="Ví dụ: Từ vựng TOEIC Part 7..."
          />
        </div>

        <DialogFooter className="mx-0 mb-0 px-0 pb-0 pt-3 bg-transparent border-t border-border/60 flex-row justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saveMutation.isPending}
            className="rounded-xl text-xs h-9 cursor-pointer"
          >
            Hủy
          </Button>
          {deckSelection.isAuthenticated && (
            <Button
              type="submit"
              disabled={
                saveMutation.isPending ||
                !deckSelection.canSubmitDeck ||
                !isContentReady
              }
              className="rounded-xl text-xs h-9 font-semibold gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {saveMutation.isPending && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{submitLabel}</span>
            </Button>
          )}
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

interface AiHelperImportTabProps {
  wordsDraft: string;
  onChangeWordsDraft: (val: string) => void;
  example: string;
  onChangeReplyInput: (val: string) => void;
  parsedResult: {
    isValid: boolean;
    items: VocabularyItem[];
    error: string | null;
  };
  onApplySingleToManual: (item: VocabularyItem) => void;
}

function AiHelperImportTab({
  wordsDraft,
  onChangeWordsDraft,
  example,
  onChangeReplyInput,
  parsedResult,
  onApplySingleToManual,
}: AiHelperImportTabProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyPrompt = async () => {
    const prompt = buildAiVocabPrompt(wordsDraft, example);
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedPrompt(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedPrompt(false), 2000);
      toast.success("Đã sao chép! Hãy mở ChatGPT hoặc Gemini rồi dán vào.");
    } catch {
      toast.error("Không thể truy cập clipboard. Vui lòng thử lại.");
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        toast.info("Bộ nhớ tạm đang trống, bạn hãy copy kết quả của AI trước nhé.");
        return;
      }
      onChangeReplyInput(clipText);
    } catch {
      toast.info("Hãy bấm vào ô bên cạnh rồi nhấn Ctrl+V để dán.");
    }
  };

  return (
    <div className="space-y-3">
      {/* Bước 1 */}
      <div className="p-3 rounded-2xl bg-muted/40 border border-border/70 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            1. Gửi yêu cầu cho AI
          </span>
          <div className="flex items-center gap-2 text-[11px]">
            <a
              href="https://chatgpt.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-primary hover:underline font-medium"
            >
              <span>ChatGPT</span>
              <ExternalLink className="size-2.5" />
            </a>
            <span className="text-border">·</span>
            <a
              href="https://gemini.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-primary hover:underline font-medium"
            >
              <span>Gemini</span>
              <ExternalLink className="size-2.5" />
            </a>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={wordsDraft}
            onChange={(e) => onChangeWordsDraft(e.target.value)}
            placeholder="Nhập 1 hoặc nhiều từ (vd: handheld, enclosed)..."
            className="rounded-xl text-xs h-9 bg-background flex-1"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleCopyPrompt}
            className="h-9 px-3 rounded-xl text-xs font-semibold gap-1.5 cursor-pointer shrink-0"
          >
            {copiedPrompt ? (
              <>
                <Check className="size-3.5" />
                <span>Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>Sao chép lệnh</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Bước 2: Không hiện đống JSON thô — chỉ hiện nút Dán / ô Paste 1 dòng và thẻ xem trước sạch đẹp */}
      {parsedResult.isValid ? (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>Đã nhận {parsedResult.items.length} từ vựng</span>
            </span>
            <div className="flex items-center gap-2.5 text-[11px]">
              {parsedResult.items.length === 1 && (
                <button
                  type="button"
                  onClick={() => onApplySingleToManual(parsedResult.items[0])}
                  className="text-primary hover:underline cursor-pointer font-medium"
                >
                  Chỉnh sửa
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeReplyInput("")}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer font-medium"
              >
                <RotateCcw className="size-3" />
                <span>Dán lại</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
            {parsedResult.items.map((item) => (
              <div
                key={item.id}
                className="text-xs bg-background rounded-xl px-3 py-2 border border-border/60 space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0 truncate">
                    <span className="font-semibold text-foreground">
                      {item.word}
                    </span>
                    {item.phonetic && (
                      <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
                        {item.phonetic}
                      </span>
                    )}
                    <span className="ml-1.5 text-[11px] text-muted-foreground">
                      ({getPartOfSpeechLabel(item.partOfSpeech)})
                    </span>
                  </div>
                </div>
                <p className="text-xs text-primary font-medium leading-snug">
                  {item.vietnameseMeaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-muted/30 border border-dashed border-border space-y-2">
          <p className="text-xs font-semibold text-foreground">
            2. Nhận kết quả từ AI
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePasteFromClipboard}
              className="h-9 px-3 rounded-xl text-xs font-semibold gap-1.5 text-primary border-primary/30 hover:bg-primary/10 cursor-pointer shrink-0"
            >
              <ClipboardPaste className="size-3.5" />
              <span>Dán kết quả AI</span>
            </Button>

            <Input
              value=""
              onPaste={(e) => {
                e.preventDefault();
                const pasted = e.clipboardData.getData("text");
                if (pasted.trim()) onChangeReplyInput(pasted);
              }}
              onChange={(e) => {
                if (e.target.value.trim()) onChangeReplyInput(e.target.value);
              }}
              placeholder="Hoặc bấm vào đây rồi nhấn Ctrl+V..."
              className="rounded-xl text-xs h-9 bg-background flex-1"
            />
          </div>

          {parsedResult.error && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <span className="flex-1">{parsedResult.error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function QuickAddWordToDeckModal({
  isOpen,
  onClose,
  initialWord,
  initialExample,
  defaultNewDeckTitle = "Từ vựng TOEIC",
  onSuccess,
}: QuickAddWordToDeckModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      {isOpen && (
        <QuickAddWordForm
          key={`${initialWord ?? ""}::${initialExample ?? ""}`}
          initialWord={initialWord}
          initialExample={initialExample}
          defaultNewDeckTitle={defaultNewDeckTitle}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Dialog>
  );
}
