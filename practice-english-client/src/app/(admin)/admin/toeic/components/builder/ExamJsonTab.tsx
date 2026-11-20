"use client";

import { useState } from "react";
import { Download, FileJson, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UpsertToeicGroupDto } from "@/types/toeic-dto";
import { validateToeicImportJson } from "./toeic-builder-utils";

interface ExamJsonTabProps {
  slug: string;
  groups: UpsertToeicGroupDto[];
  onApplyImport: (
    groups: UpsertToeicGroupDto[],
    metadata: Record<string, unknown> | null
  ) => void;
}

export function ExamJsonTab({ slug, groups, onApplyImport }: ExamJsonTabProps) {
  const [importJsonText, setImportJsonText] = useState("");

  const applyRawText = (rawText: string) => {
    const validation = validateToeicImportJson(rawText);
    if (!validation.ok) {
      toast.error(validation.message);
      return;
    }
    onApplyImport(validation.groups, validation.metadata);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setImportJsonText(text);
      applyRawText(text);
    } catch {
      toast.error("Không thể đọc file JSON.");
    } finally {
      e.target.value = "";
    }
  };

  const handleExportJson = () => {
    const sanitizedGroups = groups.map((g) => ({
      ...g,
      passages: g.passages?.map((p) => ({
        ...p,
        htmlContent: p.htmlContent?.replace(/\s+/g, " ").trim(),
        htmlContentVi: p.htmlContentVi?.replace(/\s+/g, " ").trim(),
      })),
    }));

    const blob = new Blob([JSON.stringify({ groups: sanitizedGroups }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug || "toeic-exam"}-groups.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-foreground">
            Nhập / Xuất JSON đề thi
          </h3>
          <p className="text-xs text-muted-foreground">
            Nhập nhanh trọn bộ đề từ file hoặc sao lưu cấu trúc JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-input bg-background hover:bg-accent text-xs font-semibold cursor-pointer transition-colors">
            <Upload className="size-3.5" />
            <span>Nhập file .json</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportJson}
            className="h-9 rounded-xl text-xs gap-1.5 cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Tải JSON</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => applyRawText(importJsonText)}
            disabled={!importJsonText.trim()}
            className="h-9 rounded-xl text-xs gap-1.5 cursor-pointer"
          >
            <FileJson className="size-3.5" />
            <span>Áp dụng JSON</span>
          </Button>
        </div>
      </div>

      <Textarea
        value={importJsonText}
        onChange={(e) => setImportJsonText(e.target.value)}
        spellCheck={false}
        placeholder='Dán JSON dạng {"groups": [...]} hoặc [...] vào đây...'
        className="rounded-2xl font-mono text-xs leading-relaxed [field-sizing:fixed] h-[calc(100vh-23rem)] min-h-[380px] overflow-y-auto resize-y"
      />
    </div>
  );
}
