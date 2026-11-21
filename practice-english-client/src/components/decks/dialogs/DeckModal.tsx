"use client";

import { useState, useMemo } from "react";
import { FolderPlus, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { CreateDeckDto, DeckDetailDto, DeckSummaryDto } from "@/types/deck";
import { DeckColorPicker, AVAILABLE_COLORS } from "@/components/decks/common/DeckColorPicker";
import { useTopics } from "@/hooks/useTopics";

export const DEFAULT_SUGGESTED_CATEGORIES = [
  "Cá nhân",
  "Luyện thi IELTS",
  "Luyện thi TOEIC",
  "Giao tiếp Hàng ngày",
  "Từ vựng Hay quên",
  "Công việc & IT",
];

export interface DeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  deck?: DeckDetailDto | DeckSummaryDto | null;
  onSave: (data: CreateDeckDto) => void | Promise<unknown>;
  isSaving?: boolean;
  showPublicSwitch?: boolean;
}

export function DeckModal({
  isOpen,
  onClose,
  deck,
  onSave,
  isSaving = false,
  showPublicSwitch = false,
}: DeckModalProps) {
  const isEditing = Boolean(deck);
  const { data: topics = [] } = useTopics();

  const suggestedCategories = useMemo(() => {
    const topicNames = topics.map((t) => t.name).filter(Boolean);
    return Array.from(new Set([...topicNames, ...DEFAULT_SUGGESTED_CATEGORIES]));
  }, [topics]);

  const [title, setTitle] = useState(() => deck?.title || "");
  const [description, setDescription] = useState(() => deck?.description || "");
  const [category, setCategory] = useState(() => deck?.category || DEFAULT_SUGGESTED_CATEGORIES[0]);
  const [color, setColor] = useState(() => deck?.color || AVAILABLE_COLORS[0].value);
  const [isPublic, setIsPublic] = useState(() => deck?.isPublic ?? true);
  const [prevDeckId, setPrevDeckId] = useState<string | null>(() => deck?.id || null);

  // Đồng bộ state khi prop deck thay đổi trực tiếp trong render
  const currentDeckId = deck?.id || null;
  if (prevDeckId !== currentDeckId) {
    setPrevDeckId(currentDeckId);
    setTitle(deck?.title || "");
    setDescription(deck?.description || "");
    setCategory(deck?.category || DEFAULT_SUGGESTED_CATEGORIES[0]);
    setColor(deck?.color || AVAILABLE_COLORS[0].value);
    setIsPublic(deck?.isPublic ?? true);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSaving) return;

    const res = await onSave({
      title: title.trim(),
      description: description.trim(),
      color,
      category: category.trim(),
      isPublic: showPublicSwitch ? isPublic : undefined,
    });

    if (res === null || res === false) return;

    if (!isEditing) {
      setTitle("");
      setDescription("");
      setCategory(DEFAULT_SUGGESTED_CATEGORIES[0]);
      setColor(AVAILABLE_COLORS[0].value);
      setIsPublic(true);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <DialogHeader className="space-y-1 pr-6">
          <div
            className={cn(
              "size-9 sm:size-10 rounded-xl flex items-center justify-center mb-0.5 sm:mb-1",
              isEditing
                ? "bg-primary/10 text-primary"
                : "bg-teal-500/10 text-teal-600 dark:text-teal-400"
            )}
          >
            {isEditing ? <Pencil className="size-4.5 sm:size-5" /> : <FolderPlus className="size-4.5 sm:size-5" />}
          </div>
          <DialogTitle className="text-lg sm:text-xl font-bold font-heading">
            {isEditing ? "Chỉnh Sửa Bộ Thẻ Học Tập" : "Tạo Bộ Thẻ Học Tập Mới"}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            {isEditing
              ? "Cập nhật tên gọi, danh mục hoặc màu sắc nhận diện của bộ thẻ này"
              : "Tổ chức các từ vựng theo chuyên đề hoặc mục tiêu ôn tập riêng của bạn"}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5 pt-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Tên bộ thẻ <span className="text-rose-500">*</span>
            </label>
            <Input
              placeholder={isEditing ? "VD: Từ vựng IELTS Writing Task 2..." : "VD: Từ vựng IELTS Writing Task 2, Từ hay quên..."}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl h-9.5 text-sm"
              required
              disabled={isSaving}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Mô tả ngắn
            </label>
            <Textarea
              placeholder={isEditing ? "VD: Tổng hợp các từ học thuật đắt giá..." : "VD: Tập hợp các từ vựng chủ đề môi trường và công nghệ..."}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl text-xs resize-none"
              disabled={isSaving}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Danh mục chuyên đề
            </label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Nhập hoặc chọn chuyên đề..."
              className="rounded-xl text-xs h-9"
              disabled={isSaving}
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 max-h-24 overflow-y-auto">
              {suggestedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  disabled={isSaving}
                  className={cn(
                    "text-[11px] px-2 py-0.5 rounded-md border transition-all cursor-pointer",
                    category === cat
                      ? "bg-primary text-primary-foreground border-primary font-bold shadow-2xs"
                      : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border-border/70"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {showPublicSwitch && (
            <div className="flex items-center justify-between p-3 rounded-2xl border border-border/70 bg-muted/20 hover:bg-muted/30 transition-colors">
              <div className="space-y-0.5 pr-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    Trạng thái công khai
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-md",
                      isPublic
                        ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                        : "border-muted-foreground/30 text-muted-foreground bg-muted/30"
                    )}
                  >
                    {isPublic ? "Công khai" : "Bản nháp"}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {isPublic
                    ? "Bộ thẻ sẽ hiển thị công khai để học viên có thể học."
                    : "Lưu dưới dạng bản nháp, chỉ quản trị viên mới nhìn thấy."}
                </p>
              </div>

              <Switch
                checked={isPublic}
                onCheckedChange={setIsPublic}
                disabled={isSaving}
              />
            </div>
          )}

          <DeckColorPicker value={color} onChange={setColor} />

          <DialogFooter className="mx-0 mb-0 px-0 pb-0 pt-3 bg-transparent border-t border-border/60 flex-row justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving} className="rounded-xl text-xs h-9">
              Hủy
            </Button>
            <Button type="submit" disabled={!title.trim() || isSaving} className="rounded-xl font-bold text-xs h-9 shadow-sm">
              {isEditing ? "Lưu thay đổi" : "Tạo bộ thẻ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
