"use client";

import { useMemo } from "react";
import { TopicDto } from "@/types/topic";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Info } from "lucide-react";

export interface PicturePracticeGeneralInfoFormState {
  topicId: string;
  title: string;
}

interface PicturePracticeGeneralInfoStepProps {
  topics: TopicDto[];
  data: PicturePracticeGeneralInfoFormState;
  onChange: <K extends keyof PicturePracticeGeneralInfoFormState>(
    field: K,
    value: PicturePracticeGeneralInfoFormState[K]
  ) => void;
}

export function PicturePracticeGeneralInfoStep({
  topics,
  data,
  onChange,
}: PicturePracticeGeneralInfoStepProps) {
  const topicItems = useMemo(() => {
    const map: Record<string, string> = { none: "Không phân loại" };
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="space-y-1.5 md:col-span-1">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Chủ đề liên kết
          </label>
          <Select
            items={topicItems}
            value={data.topicId || "none"}
            onValueChange={(val) => {
              onChange("topicId", val === "none" ? "" : (val as string));
            }}
          >
            <SelectTrigger className="h-11 w-full rounded-xl text-base md:text-base bg-background/50">
              <SelectValue placeholder="-- Chọn chủ đề --" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none" className="text-sm sm:text-base">
                Không phân loại (Mặc định)
              </SelectItem>
              {topics.map((t) => (
                <SelectItem key={t.id} value={t.id} className="text-sm sm:text-base">
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Phân loại bộ đề theo chủ đề giúp học viên dễ tìm kiếm.
          </p>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Tiêu đề bộ đề tranh <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="Ví dụ: Set 1 - Daily Activities in the Office"
            value={data.title}
            onChange={(e) => onChange("title", e.target.value)}
            className="h-11 text-base md:text-base rounded-xl"
            required
          />
          <p className="text-xs text-muted-foreground">
            Đặt tên ngắn gọn, rõ ràng thể hiện nội dung của bộ đề thi (thường gồm 5 bức tranh).
          </p>
        </div>
      </div>

      <div className="p-4 bg-muted/40 border border-border/70 rounded-2xl flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
          <Info className="size-4.5" />
        </div>
        <div className="space-y-1 text-sm md:text-base leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">
            Quy chuẩn bài thi TOEIC Writing Part 1:
          </p>
          <ul className="list-disc list-inside space-y-0.5 pl-1">
            <li>Mỗi đề thi chuẩn quốc tế gồm <strong>5 bức tranh</strong> tương ứng 5 câu hỏi.</li>
            <li>Mỗi bức tranh bắt buộc cung cấp <strong>2 từ khóa</strong> (danh từ, động từ, giới từ, tính từ,...).</li>
            <li>Thí sinh phải viết <strong>đúng 1 câu tiếng Anh hoàn chỉnh</strong> miêu tả bức tranh sử dụng cả 2 từ khóa.</li>
            <li>Cung cấp ít nhất 1 câu mẫu chuẩn tiếng Anh kèm bản dịch tiếng Việt để hệ thống chấm và đối chiếu cho học viên.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
