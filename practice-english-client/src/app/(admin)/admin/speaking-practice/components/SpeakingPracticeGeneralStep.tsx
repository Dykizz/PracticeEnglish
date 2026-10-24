"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Mic, Layers, Clock, Sparkles, Loader2, FileImage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MediaUploader } from "@/components/ui/MediaUploader";
import { TopicDto } from "@/types/topic";
import { SpeakingGeneralInfoFormState } from "@/types/speaking-practice";

export interface SpeakingPracticeGeneralStepProps {
  data: SpeakingGeneralInfoFormState;
  onChange: <K extends keyof SpeakingGeneralInfoFormState>(
    field: K,
    value: SpeakingGeneralInfoFormState[K]
  ) => void;
  topics: TopicDto[];
  onGenerateAi?: (file?: File) => void;
  isGeneratingAi?: boolean;
}

export function SpeakingPracticeGeneralStep({
  data,
  onChange,
  topics,
  onGenerateAi,
  isGeneratingAi,
}: SpeakingPracticeGeneralStepProps) {
  const topicItems = useMemo(() => {
    const map: Record<string, string> = { none: "Không phân loại" };
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  const {
    title,
    topicId,
    imageUrl,
    imageFile,
    prepTimeTotal,
    speakTimeTotal,
  } = data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4">
        <Card className="rounded-2xl border-border/70 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
              <Mic className="size-4.5 text-rose-500" /> Hình ảnh đề bài
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <MediaUploader
                value={imageUrl}
                onChange={(url) => {
                  onChange("imageUrl", url);
                  if (!url) onChange("imageFile", null);
                }}
                onFileSelect={(file) => {
                  onChange("imageFile", file);
                }}
                folder="speaking-practice"
              />
            </div>

            {imageFile && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-primary/5 border border-primary/20 text-xs">
                <div className="flex items-center gap-2 truncate">
                  <FileImage className="size-4 text-primary shrink-0" />
                  <span className="font-semibold text-foreground truncate">
                    {imageFile.name}
                  </span>
                  <span className="text-muted-foreground">
                    ({(imageFile.size / 1024).toFixed(0)} KB)
                  </span>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => onChange("imageFile", null)}
                  className="text-muted-foreground hover:text-destructive h-6 px-1.5 cursor-pointer"
                >
                  Gỡ file
                </Button>
              </div>
            )}

            {imageUrl ? (
              <div className="relative aspect-4/3 w-full rounded-xl overflow-hidden border border-border shadow-xs bg-muted">
                <Image
                  src={imageUrl}
                  alt="Đề bài"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="aspect-4/3 w-full rounded-xl border border-dashed border-border/80 flex flex-col items-center justify-center text-muted-foreground p-6 text-center">
                <Mic className="size-8 opacity-40 mb-2" />
                <p className="text-sm font-medium">Chưa có ảnh đề bài</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Nhấn nút &quot;Tải tệp lên&quot; ở trên để chọn ảnh từ thiết bị của bạn
                </p>
              </div>
            )}

            {imageFile && onGenerateAi && (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => onGenerateAi(imageFile)}
                disabled={isGeneratingAi}
                className="w-full rounded-xl h-10.5 text-xs sm:text-sm font-semibold cursor-pointer gap-2 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-xs"
              >
                {isGeneratingAi ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>AI đang phân tích bức ảnh này...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4 text-amber-300 fill-amber-300" />
                    <span>Gửi file ảnh này để AI gợi ý</span>
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <Card className="rounded-2xl border-border/70 shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
              <Layers className="size-4.5 text-primary" /> Thông tin cơ bản
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm sm:text-base font-semibold text-foreground/90">
                Tiêu đề bài thi <span className="text-destructive">*</span>
              </label>
              <Input
                value={title}
                onChange={(e) => onChange("title", e.target.value)}
                placeholder="VD: Miêu tả tranh: Mua sắm & Ngồi ngoài trời..."
                className="h-11 px-3.5 text-base md:text-base rounded-xl"
                required
              />
              <p className="text-xs text-muted-foreground">
                Đặt tên ngắn gọn, rõ ràng thể hiện nội dung bức tranh đề thi nói.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5 h-6">
                  <Layers className="size-4 text-primary" /> Chủ đề liên kết
                </label>
                <Select
                  items={topicItems}
                  value={topicId || "none"}
                  onValueChange={(val) => {
                    onChange("topicId", val === "none" ? "" : (val as string));
                  }}
                >
                  <SelectTrigger size="lg" className="w-full h-11 rounded-xl text-base md:text-base bg-background/50">
                    <SelectValue placeholder="-- Chọn chủ đề --" />
                  </SelectTrigger>
                  <SelectContent className="min-w-[var(--anchor-width)]">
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
                  Phân loại bộ đề giúp học viên dễ tìm kiếm.
                </p>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5 h-6">
                  <Clock className="size-4 text-primary" /> Chuẩn bị (giây)
                </label>
                <Input
                  type="number"
                  value={prepTimeTotal}
                  onChange={(e) => onChange("prepTimeTotal", Number(e.target.value))}
                  className="w-full h-11 px-3.5 text-base md:text-base rounded-xl font-mono text-center font-bold"
                />
                <p className="text-xs text-muted-foreground">
                  Chuẩn TOEIC Part 2: 45 giây.
                </p>
              </div>

              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-1.5 h-6">
                  <Clock className="size-4 text-rose-500" /> Trả lời (giây)
                </label>
                <Input
                  type="number"
                  value={speakTimeTotal}
                  onChange={(e) => onChange("speakTimeTotal", Number(e.target.value))}
                  className="w-full h-11 px-3.5 text-base md:text-base rounded-xl font-mono text-center font-bold"
                />
                <p className="text-xs text-muted-foreground">
                  Chuẩn TOEIC Part 2: 30 giây.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
