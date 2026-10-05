"use client";

import { useState } from "react";
import { Loader2, Wand2, Sparkles, Mail } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useGenerateEmailAi } from "@/hooks/useEmailPractices";
import { GeneratedEmailResultDto } from "@/types/email-practice";
import { toast } from "sonner";

interface GenerateEmailAiModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (result: GeneratedEmailResultDto) => void;
}

const CATEGORY_OPTIONS = [
  { value: "Customer Service", label: "Customer Service (Khiếu nại / Chăm sóc khách hàng)" },
  { value: "Meeting & Schedule", label: "Meeting & Schedule (Đặt lịch / Đổi lịch họp đối tác)" },
  { value: "Orders & Logistics", label: "Orders & Logistics (Đặt hàng / Giao trễ / Báo giá)" },
  { value: "Facility & Booking", label: "Facility & Booking (Thuê phòng họp / Sự kiện)" },
  { value: "HR & Workplace Policy", label: "HR & Workplace (Nhân sự / Xin nghỉ / Quy định)" },
  { value: "General Business Inquiry", label: "General Inquiry (Hỏi thông tin dịch vụ chung)" },
];

const PROMPT_SUGGESTIONS = [
  "Khách hàng phàn nàn hàng giao trễ và hộp sản phẩm bị rách khi vận chuyển",
  "Xin dời buổi họp thuyết trình dự án sang chiều thứ Sáu do xung đột lịch",
  "Hỏi báo giá và đặt phòng hội nghị 50 người kèm tiệc trà nhẹ giữa giờ",
  "Phản hồi thư của đối tác hỏi về chính sách bảo hành và đổi trả thiết bị",
];

export function GenerateEmailAiModal({
  open,
  onOpenChange,
  onSuccess,
}: GenerateEmailAiModalProps) {
  const generateAiMutation = useGenerateEmailAi();

  const [category, setCategory] = useState<string>("Customer Service");
  const [prompt, setPrompt] = useState<string>("");

  const handleGenerate = async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      toast.error("Vui lòng nhập ý tưởng hoặc yêu cầu tình huống email.");
      return;
    }

    try {
      const result = await generateAiMutation.mutateAsync({
        category,
        prompt: trimmedPrompt,
      });

      toast.success("AI đã tạo xong đề email TOEIC và các câu luyện tập!");
      onSuccess(result);
      onOpenChange(false);
    } catch {
      // Error is handled in useGenerateEmailAi onError toast
    }
  };

  return (
    <Dialog open={open} onOpenChange={generateAiMutation.isPending ? () => {} : onOpenChange}>
      <DialogContent className="sm:max-w-xl flex flex-col p-6 gap-5 overflow-hidden">
        <DialogHeader className="gap-2 border-b border-border/60 pb-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <Sparkles className="size-5 text-primary" />
            <span>Soạn đề Email TOEIC tự động với AI</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Chọn bối cảnh công sở và nhập tình huống mong muốn. AI sẽ tự động tạo thư đến (Incoming Email), các chỉ dẫn (Directions), email phản hồi mẫu và bóc tách từng câu song ngữ kèm gợi ý từ vựng.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground/85 flex items-center gap-1.5">
              <Mail className="size-3.5 text-primary" />
              <span>Phân loại tình huống công sở</span>
            </label>
            <Select
              value={category}
              onValueChange={(val) => {
                if (val) setCategory(val as string);
              }}
              disabled={generateAiMutation.isPending}
            >
              <SelectTrigger className="h-10 w-full rounded-xl text-sm bg-background">
                <SelectValue placeholder="-- Chọn phân loại --" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map((c) => (
                  <SelectItem key={c.value} value={c.value} className="text-sm">
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Gợi ý tình huống nhanh:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PROMPT_SUGGESTIONS.map((item, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  onClick={() => !generateAiMutation.isPending && setPrompt(item)}
                  className="cursor-pointer text-xs py-1 px-2.5 rounded-lg border-border/80 hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all select-none"
                >
                  {item.length > 42 ? item.slice(0, 42) + "..." : item}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground/85 flex items-center gap-1">
              <span>Mô tả tình huống / Yêu cầu đề bài</span>
              <span className="text-destructive">*</span>
            </label>
            <Textarea
              placeholder="Ví dụ: Khách hàng gửi email phàn nàn vì đơn hàng đồ dùng văn phòng giao thiếu 2 máy in, yêu cầu gửi bổ sung khẩn cấp trong 2 ngày và giải thích nguyên nhân..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={generateAiMutation.isPending}
              className="min-h-[120px] text-sm! md:text-base! leading-relaxed resize-none rounded-xl bg-background"
            />
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-sm text-muted-foreground leading-relaxed flex items-center gap-2">
            <span className="text-primary text-base shrink-0">💡</span>
            <span>Quá trình tạo mất khoảng 5 - 15 giây. Sau khi tạo, bạn có thể kiểm tra và chỉnh sửa lại toàn bộ trước khi lưu.</span>
          </div>
        </div>

        <DialogFooter className="border-t border-border/60 pt-3 gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={generateAiMutation.isPending}
            className="text-sm h-10 px-4 rounded-xl"
          >
            Hủy bỏ
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleGenerate}
            disabled={generateAiMutation.isPending || !prompt.trim()}
            className="text-sm h-10 px-5 rounded-xl gap-2 font-semibold bg-linear-to-r from-primary to-primary/80 hover:opacity-95 shadow-sm"
          >
            {generateAiMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Đang tạo đề email...</span>
              </>
            ) : (
              <>
                <Wand2 className="size-4" />
                <span>Tạo đề email với AI</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
