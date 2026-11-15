"use client";

import { useState } from "react";
import { FileJson, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { UpsertToeicGroupDto } from "@/types/toeic-dto";
import { validateAndNormalizeGroupJson } from "./toeic-builder-utils";
import { getSampleGroupJson } from "./toeic-group-samples";

interface GroupJsonImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: UpsertToeicGroupDto;
  onApply: (updated: UpsertToeicGroupDto) => void;
}

export function GroupJsonImportDialog({
  open,
  onOpenChange,
  group,
  onApply,
}: GroupJsonImportDialogProps) {
  const [jsonText, setJsonText] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setJsonText(content);
      toast.info("Đã đọc file JSON. Nhấn 'Áp dụng vào nhóm' để nạp dữ liệu.");
    } catch {
      toast.error("Không thể đọc file JSON.");
    } finally {
      e.target.value = "";
    }
  };

  const handleApply = () => {
    const result = validateAndNormalizeGroupJson(jsonText, group);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    onApply(result.group);
    setJsonText("");
    onOpenChange(false);
    toast.success(
      `Đã nạp ${result.group.questions.length} câu hỏi vào nhóm hiện tại.`
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl w-[95vw] p-6 sm:p-7 rounded-3xl gap-4">
        <DialogHeader className="gap-1.5 pb-3 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileJson className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground">
                Import JSON cho nhóm câu hỏi
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Dán JSON của nhóm (hoặc chọn file .json). Part, mã nhóm và thứ tự nhóm hiện tại sẽ được giữ nguyên.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-input bg-background hover:bg-accent text-sm font-medium cursor-pointer transition-colors">
              <Upload className="size-4" />
              <span>Chọn file .json</span>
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
              onClick={() => setJsonText(getSampleGroupJson(group.partNumber))}
              className="h-9 rounded-xl text-sm text-primary border-primary/30 cursor-pointer"
            >
              Chèn mẫu chuẩn Part {group.partNumber}
            </Button>
          </div>

          <Textarea
            rows={12}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            spellCheck={false}
            placeholder='Dán JSON nhóm dạng {"passages": [...], "questions": [...]} vào đây...'
            className="rounded-xl font-mono text-sm leading-relaxed max-h-[340px]"
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-sm cursor-pointer"
          >
            Hủy
          </Button>
          <Button
            type="button"
            disabled={!jsonText.trim()}
            onClick={handleApply}
            className="rounded-xl text-sm gap-1.5 cursor-pointer"
          >
            <FileJson className="size-4" />
            <span>Áp dụng vào nhóm</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

