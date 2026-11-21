"use client";

import { useState } from "react";
import { Target, Sparkles, Check, Flame, Coffee, Compass, Zap, Trophy, PenTool } from "lucide-react";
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

export interface DailyGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGoal: number;
  onSave: (goal: number) => Promise<unknown> | void;
  isSaving?: boolean;
}

const PRESET_GOALS = [
  { value: 10, label: "Thong thả", time: "~5p", icon: Coffee, desc: "Duy trì nhẹ nhàng" },
  { value: 15, label: "Tiêu chuẩn", time: "~8p", icon: Compass, desc: "Khuyên dùng hàng ngày", recommended: true },
  { value: 20, label: "Chăm chỉ", time: "~12p", icon: Flame, desc: "Tăng tốc phản xạ" },
  { value: 30, label: "Bứt phá", time: "~18p", icon: Zap, desc: "Luyện thi cấp tốc" },
  { value: 50, label: "Cày cấp", time: "~30p", icon: Trophy, desc: "Cường độ cao" },
];

export function DailyGoalModal({
  isOpen,
  onClose,
  currentGoal,
  onSave,
  isSaving = false,
}: DailyGoalModalProps) {
  const initialIsCustom = !PRESET_GOALS.some((p) => p.value === (currentGoal || 20));
  const [isCustomMode, setIsCustomMode] = useState<boolean>(initialIsCustom);
  const [selectedGoal, setSelectedGoal] = useState<number>(currentGoal || 20);
  const [customValue, setCustomValue] = useState<string>(() =>
    initialIsCustom ? String(currentGoal || "") : ""
  );

  const handleSelectPreset = (val: number) => {
    setSelectedGoal(val);
    setIsCustomMode(false);
  };

  const handleEnableCustom = () => {
    setIsCustomMode(true);
    if (!customValue) {
      setCustomValue(String(selectedGoal));
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setCustomValue(val);
    if (val) {
      const num = parseInt(val, 10);
      if (num >= 5 && num <= 200) {
        setSelectedGoal(num);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalGoal = isCustomMode && customValue ? parseInt(customValue, 10) : selectedGoal;
    const clamped = Math.min(200, Math.max(5, finalGoal || 20));
    await onSave(clamped);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border/80 shadow-2xl">
        <DialogHeader className="space-y-1.5 pb-1 pr-6">
          <div className="flex items-center gap-3">
            <div className="size-9 sm:size-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary/20 to-teal-500/20 text-primary flex items-center justify-center shrink-0 border border-primary/25 shadow-2xs">
              <Target className="size-5 sm:size-6" />
            </div>
            <div>
              <DialogTitle className="text-lg sm:text-xl font-bold font-heading text-foreground">
                Chọn Mục Tiêu Học Mỗi Ngày
              </DialogTitle>
              <p className="text-xs text-muted-foreground">
                Số từ vựng bạn muốn ôn tập và học mới mỗi ngày để duy trì chuỗi học
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4 pt-1 sm:pt-2">
          {/* Lưới chọn mục tiêu dạng thẻ trực quan (Grid 3 cột) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
            {PRESET_GOALS.map((preset) => {
              const Icon = preset.icon;
              const isSelected = !isCustomMode && selectedGoal === preset.value;

              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => handleSelectPreset(preset.value)}
                  className={cn(
                    "relative flex flex-col items-center justify-center p-2.5 sm:p-3.5 rounded-2xl border transition-all text-center cursor-pointer group",
                    isSelected
                      ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/40 -translate-y-0.5"
                      : "border-border/70 bg-card hover:bg-muted/40 hover:border-border/90"
                  )}
                >
                  {preset.recommended && (
                    <span className="absolute -top-2 right-2 inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500 text-white shadow-xs">
                      <Sparkles className="size-2.5" />
                      Khuyên dùng
                    </span>
                  )}

                  <div
                    className={cn(
                      "size-8 rounded-xl flex items-center justify-center mb-1.5 transition-colors",
                      isSelected
                        ? "bg-primary text-white shadow-2xs"
                        : "bg-muted text-muted-foreground group-hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" />
                  </div>

                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xl font-black font-mono text-foreground">
                      {preset.value}
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground">từ</span>
                  </div>

                  <span className="text-xs font-bold text-foreground mt-0.5">
                    {preset.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground/80 mt-0.5 font-medium">
                    {preset.time}
                  </span>

                  {isSelected && (
                    <div className="absolute top-2 left-2 size-4 rounded-full bg-primary text-white flex items-center justify-center">
                      <Check className="size-2.5" />
                    </div>
                  )}
                </button>
              );
            })}

            {/* Thẻ tùy chỉnh số từ */}
            <button
              type="button"
              onClick={handleEnableCustom}
              className={cn(
                "relative flex flex-col items-center justify-center p-3.5 rounded-2xl border transition-all text-center cursor-pointer group",
                isCustomMode
                  ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/40 -translate-y-0.5"
                  : "border-border/70 bg-card hover:bg-muted/40 hover:border-border/90"
              )}
            >
              <div
                className={cn(
                  "size-8 rounded-xl flex items-center justify-center mb-1.5 transition-colors",
                  isCustomMode
                    ? "bg-primary text-white shadow-2xs"
                    : "bg-muted text-muted-foreground group-hover:text-foreground"
                )}
              >
                <PenTool className="size-4" />
              </div>
              <span className="text-xl font-black font-mono text-foreground">
                {isCustomMode && customValue ? customValue : "..."}
              </span>
              <span className="text-xs font-bold text-foreground mt-0.5">
                Tự nhập số
              </span>
              <span className="text-[10px] text-muted-foreground/80 mt-0.5 font-medium">
                5 - 200 từ
              </span>

              {isCustomMode && (
                <div className="absolute top-2 left-2 size-4 rounded-full bg-primary text-white flex items-center justify-center">
                  <Check className="size-2.5" />
                </div>
              )}
            </button>
          </div>

          {/* Ô nhập số lượng khi chọn Tự nhập số */}
          {isCustomMode && (
            <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/80 space-y-2 animate-in fade-in-0 duration-200">
              <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Nhập số lượng từ mục tiêu mỗi ngày:</span>
                <span className="text-primary font-bold text-xs font-mono">
                  {customValue ? `${customValue} từ/ngày` : "Tối thiểu 5 từ"}
                </span>
              </label>
              <div className="relative">
                <Input
                  type="number"
                  min={5}
                  max={200}
                  autoFocus
                  placeholder="Ví dụ: 25..."
                  value={customValue}
                  onChange={handleCustomChange}
                  className="h-10 rounded-xl pr-16 font-mono text-sm bg-background"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground pointer-events-none">
                  từ / ngày
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="mx-0 mb-0 px-0 pb-0 pt-3 bg-transparent border-t border-border/60 flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl text-xs font-semibold h-9 sm:h-10 cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="rounded-xl text-xs font-bold gap-2 h-9 sm:h-10 px-4 sm:px-5 cursor-pointer shadow-md"
            >
              <Check className="size-4" />
              <span>{isSaving ? "Đang lưu..." : "Xác nhận mục tiêu"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
