"use client";

import { useState, useMemo } from "react";
import {
  FileJson,
  Sparkles,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  parseArticleJson,
  ARTICLE_JSON_TEMPLATES,
  ParsedArticleResult,
} from "@/lib/article-json-helpers";
import { toast } from "sonner";

interface ImportArticleJsonModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (data: ParsedArticleResult) => void;
}

export function ImportArticleJsonModal({
  isOpen,
  onOpenChange,
  onApply,
}: ImportArticleJsonModalProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  // Phân tích cú pháp JSON theo thời gian thực
  const { data: parsedData, error: parseError } = useMemo(() => {
    if (!jsonInput.trim()) return { data: undefined, error: undefined };
    return parseArticleJson(jsonInput);
  }, [jsonInput]);

  const stats = useMemo(() => {
    if (!parsedData) return null;
    const totalSentences = parsedData.paragraphs.reduce(
      (acc, p) => acc + (p.sentences?.length || 0),
      0
    );
    const totalGrammarHints = parsedData.paragraphs.reduce(
      (acc, p) =>
        acc +
        (p.sentences?.reduce((gAcc, s) => gAcc + (s.grammarHints?.length || 0), 0) || 0),
      0
    );

    const totalMnemonics = parsedData.vocabularies.filter((v) => Boolean(v.mnemonic)).length;
    const totalCollocations = parsedData.vocabularies.filter(
      (v) => Boolean(v.collocations && v.collocations.length > 0)
    ).length;
    const totalEnglishDefinitions = parsedData.vocabularies.filter(
      (v) => Boolean(v.englishDefinition)
    ).length;

    return {
      titleEn: parsedData.generalInfo.titleEn,
      titleVi: parsedData.generalInfo.titleVi,
      type: parsedData.generalInfo.type,
      level: parsedData.generalInfo.level,
      paragraphsCount: parsedData.paragraphs.length,
      sentencesCount: totalSentences,
      vocabulariesCount: parsedData.vocabularies.length,
      grammarHintsCount: totalGrammarHints,
      mnemonicsCount: totalMnemonics,
      collocationsCount: totalCollocations,
      englishDefinitionsCount: totalEnglishDefinitions,
    };
  }, [parsedData]);

  const handleCopyTemplate = (templateString: string, label: string) => {
    navigator.clipboard.writeText(templateString);
    setCopiedLabel(label);
    toast.success(`Đã sao chép ${label}!`);
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  const handleApply = () => {
    if (parseError) {
      toast.error(parseError);
      return;
    }
    if (!parsedData) {
      toast.warning("Vui lòng dán dữ liệu JSON bài học hợp lệ.");
      return;
    }

    onApply(parsedData);
    setJsonInput("");
    onOpenChange(false);
  };

  const handleClose = () => {
    setJsonInput("");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => (!open ? handleClose() : onOpenChange(open))}>
      <DialogContent className="sm:max-w-4xl lg:max-w-5xl w-[95vw] max-h-[92vh] flex flex-col p-6 sm:p-7 rounded-3xl gap-4 overflow-hidden">
        <DialogHeader className="gap-1.5 pb-3 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileJson className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                <span>Nhập toàn bộ bài học từ JSON</span>
                <Badge variant="outline" className="text-xs font-medium text-primary border-primary/30">
                  Full Article Import
                </Badge>
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Nạp tự động thông tin bài, các đoạn văn, câu song ngữ, từ vựng và gợi ý ngữ pháp từ một cấu trúc JSON duy nhất.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-muted-foreground font-semibold shrink-0">Sao chép mẫu:</span>
              {ARTICLE_JSON_TEMPLATES.map((tmpl) => (
                <Button
                  key={tmpl.type}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopyTemplate(tmpl.template, tmpl.label)}
                  className="rounded-xl h-8 px-2.5 text-xs gap-1 cursor-pointer font-medium hover:text-foreground"
                  title={`Sao chép ${tmpl.label} vào bộ nhớ tạm`}
                >
                  {copiedLabel === tmpl.label ? (
                    <Check className="size-3 text-emerald-500" />
                  ) : (
                    <Copy className="size-3 text-muted-foreground" />
                  )}
                  <span>{tmpl.shortLabel}</span>
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {!jsonInput.trim() ? (
                <span className="text-xs text-muted-foreground italic">
                  Dán chuỗi JSON vào ô dưới để phân tích
                </span>
              ) : parseError ? (
                <span className="text-xs text-destructive font-medium flex items-center gap-1">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{parseError}</span>
                </span>
              ) : (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>Cú pháp JSON hoàn toàn hợp lệ!</span>
                </span>
              )}
            </div>
          </div>

          <div className="bg-muted/50 border border-border/60 rounded-xl px-3.5 py-2 space-y-1 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <span className="font-semibold text-foreground shrink-0">Lưu ý:</span>
              <span>
                Trường <strong>Chủ đề (Topic)</strong> giữ theo chủ đề đang chọn trên trang (bỏ qua giá trị trong JSON).
              </span>
            </div>
            <div>
              <span className="font-semibold text-foreground">Giá trị <code className="font-mono">partOfSpeech</code> hợp lệ:</span>{" "}
              <code className="font-mono text-[11px]">
                Noun, Verb, Adjective, Adverb, Phrase, PhrasalVerb, Idiom, Preposition, Conjunction
              </code>
            </div>
          </div>
        </div>

        <div className="relative flex-1 min-h-[260px] max-h-[380px] flex flex-col">
          <Textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder={`Dán chuỗi JSON bài học vào đây... Ví dụ:\n{\n  "type": "Reading",\n  "level": "Intermediate",\n  "titleEn": "The Art of Vietnamese Coffee",\n  "titleVi": "Nghệ thuật Cà phê Việt",\n  "paragraphs": [ ... ]\n}`}
            className="w-full h-full min-h-[260px] max-h-[380px] resize-none font-mono text-xs leading-relaxed bg-muted/20 border-border/80 focus:border-primary/50 rounded-2xl p-4 shadow-inner"
            spellCheck={false}
          />
        </div>

        {stats && (
          <div className="bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-foreground truncate">
                {stats.titleEn}{" "}
                {stats.titleVi && (
                  <span className="text-muted-foreground font-normal">
                    ({stats.titleVi})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge variant="secondary" className="text-[10px] font-semibold">
                  {stats.type}
                </Badge>
                <Badge variant="outline" className="text-[10px] font-semibold text-emerald-600 border-emerald-500/30">
                  {stats.level}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-emerald-500/15 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {stats.paragraphsCount} đoạn văn
              </span>
              <span>•</span>
              <span className="font-medium text-foreground">
                {stats.sentencesCount} câu song ngữ
              </span>
              <span>•</span>
              <span className="font-medium text-foreground">
                {stats.vocabulariesCount} từ vựng
              </span>
              {stats.englishDefinitionsCount > 0 && (
                <>
                  <span>•</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    {stats.englishDefinitionsCount} định nghĩa EN
                  </span>
                </>
              )}
              {stats.collocationsCount > 0 && (
                <>
                  <span>•</span>
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    {stats.collocationsCount} cụm từ đi kèm
                  </span>
                </>
              )}
              {stats.mnemonicsCount > 0 && (
                <>
                  <span>•</span>
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    {stats.mnemonicsCount} mẹo ghi nhớ
                  </span>
                </>
              )}
              {stats.grammarHintsCount > 0 && (
                <>
                  <span>•</span>
                  <span className="font-medium text-purple-600 dark:text-purple-400">
                    {stats.grammarHintsCount} điểm ngữ pháp
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="pt-2 border-t border-border/50 gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="rounded-xl h-10 px-4 cursor-pointer text-xs sm:text-sm font-semibold"
          >
            Đóng
          </Button>

          <Button
            type="button"
            onClick={handleApply}
            disabled={!parsedData || Boolean(parseError)}
            className="rounded-xl h-10 px-5 cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center gap-2 shadow-xs text-xs sm:text-sm"
          >
            <Sparkles className="size-4" />
            <span>Nạp nội dung vào bài học</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

