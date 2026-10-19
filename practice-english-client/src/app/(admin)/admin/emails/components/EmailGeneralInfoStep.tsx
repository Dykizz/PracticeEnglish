"use client";

import { Plus, Trash2, Mail, Sparkles, Send, Inbox, ListCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface EmailGeneralInfoFormState {
  title: string;
  sender: string;
  recipient: string;
  subject: string;
  incomingEmail: string;
  directions: string[];
  fullEnglishResponse: string;
  fullVietnameseResponse: string;
}

interface EmailGeneralInfoStepProps {
  data: EmailGeneralInfoFormState;
  onChange: <K extends keyof EmailGeneralInfoFormState>(
    field: K,
    value: EmailGeneralInfoFormState[K]
  ) => void;
  onSplitSentences?: () => void;
}

export function EmailGeneralInfoStep({
  data,
  onChange,
  onSplitSentences,
}: EmailGeneralInfoStepProps) {
  const handleAddDirection = () => {
    onChange("directions", [...data.directions, ""]);
  };

  const handleUpdateDirection = (index: number, val: string) => {
    const list = [...data.directions];
    list[index] = val;
    onChange("directions", list);
  };

  const handleRemoveDirection = (index: number) => {
    const list = data.directions.filter((_, i) => i !== index);
    onChange("directions", list);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5">
            <span>Tiêu đề bài viết</span>
            <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="Ví dụ: Phản hồi thư mời họp dự án phần mềm mới..."
            value={data.title}
            onChange={(e) => onChange("title", e.target.value)}
            className="h-11 text-base md:text-base rounded-xl"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5">
              <Send className="size-4 text-primary" />
              <span>Người gửi (From)</span>
              <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Ví dụ: John Smith (HR Manager)"
              value={data.sender}
              onChange={(e) => onChange("sender", e.target.value)}
              className="h-11 text-base md:text-base rounded-xl"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5">
              <Inbox className="size-4 text-primary" />
              <span>Người nhận (To)</span>
              <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Ví dụ: All Staff Members"
              value={data.recipient}
              onChange={(e) => onChange("recipient", e.target.value)}
              className="h-11 text-base md:text-base rounded-xl"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5">
              <Mail className="size-4 text-primary" />
              <span>Tiêu đề thư (Subject)</span>
              <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Ví dụ: Notice of Annual Team Building Trip"
              value={data.subject}
              onChange={(e) => onChange("subject", e.target.value)}
              className="h-11 text-base md:text-base rounded-xl"
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5">
          <Mail className="size-4 text-primary" />
          <span>Nội dung thư nhận được (Incoming Email)</span>
          <span className="text-destructive">*</span>
        </label>
        <Textarea
          placeholder="Nhập toàn bộ nội dung bức thư mà học viên nhận được để đọc hiểu và phản hồi..."
          value={data.incomingEmail}
          onChange={(e) => onChange("incomingEmail", e.target.value)}
          rows={6}
          className="text-base md:text-base rounded-xl leading-relaxed whitespace-pre-wrap font-sans"
          required
        />
      </div>

      <div className="space-y-3.5 p-4 sm:p-5 bg-muted/30 border border-border/70 rounded-2xl">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <label className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-1.5">
              <ListCheck className="size-4 text-primary" />
              <span>Yêu cầu cần phản hồi trong thư (Directions)</span>
              {data.directions.length > 0 && (
                <Badge variant="secondary" className="px-2 py-0.5 text-xs font-semibold rounded-full">
                  {data.directions.length}
                </Badge>
              )}
            </label>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Các chỉ dẫn mà người học cần đáp ứng khi viết thư phản hồi (mỗi dòng 1 yêu cầu).
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddDirection}
            className="h-9 gap-1.5 text-xs sm:text-sm font-semibold rounded-xl border-primary/30 text-primary hover:bg-primary/10 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Thêm yêu cầu</span>
          </Button>
        </div>

        {data.directions.length === 0 ? (
          <div className="py-4 text-center text-sm text-muted-foreground border border-dashed border-border/70 rounded-xl bg-background/50">
            Chưa có yêu cầu nào. Nhấn &ldquo;Thêm yêu cầu&rdquo; để thiết lập chỉ dẫn phản hồi.
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.directions.map((direction, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="flex items-center justify-center size-7 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-bold shrink-0">
                  {idx + 1}
                </span>
                <Input
                  placeholder={`Ví dụ: Confirm you received the invitation and express excitement...`}
                  value={direction}
                  onChange={(e) => handleUpdateDirection(idx, e.target.value)}
                  className="h-10 text-base md:text-base bg-background rounded-xl flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveDirection(idx)}
                  className="size-9 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 cursor-pointer rounded-lg"
                  title="Xóa yêu cầu"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Bài viết phản hồi mẫu (Tiếng Việt) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Toàn bộ nội dung email phản hồi mẫu hoàn chỉnh bằng tiếng Việt..."
            value={data.fullVietnameseResponse}
            onChange={(e) => onChange("fullVietnameseResponse", e.target.value)}
            rows={10}
            className="text-base md:text-base rounded-xl leading-relaxed whitespace-pre-wrap"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm sm:text-base font-semibold text-foreground/90">
            Bài viết phản hồi mẫu (Tiếng Anh) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Toàn bộ nội dung email phản hồi mẫu hoàn chỉnh bằng tiếng Anh..."
            value={data.fullEnglishResponse}
            onChange={(e) => onChange("fullEnglishResponse", e.target.value)}
            rows={10}
            className="text-base md:text-base rounded-xl leading-relaxed whitespace-pre-wrap"
            required
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-muted/40 border border-border/70 rounded-2xl">
        <div className="space-y-0.5">
          <p className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-1.5">
            <Sparkles className="size-4.5 text-primary" />
            <span>Tự động tách câu luyện tập</span>
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Hệ thống sẽ bóc tách bài email phản hồi thành từng câu đơn lẻ tương ứng để học viên luyện dịch ở Bước 2.
          </p>
        </div>
        {onSplitSentences && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSplitSentences}
            className="gap-2 text-sm sm:text-base font-semibold rounded-xl shrink-0 h-10 sm:h-11 px-4 sm:px-5 bg-background/80 hover:bg-background border-primary/20 text-primary hover:text-primary hover:border-primary/40 shadow-2xs cursor-pointer"
          >
            <Sparkles className="size-4" />
            <span>Tự động tách các câu</span>
          </Button>
        )}
      </div>
    </div>
  );
}
