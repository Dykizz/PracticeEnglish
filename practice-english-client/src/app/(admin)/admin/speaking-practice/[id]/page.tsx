"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Mic,
  Pencil,
  Clock,
  Sparkles,
  ExternalLink,
  Layers,
  ArrowLeft,
  Loader2,
  User,
  Package,
  MapPin,
  Calendar,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { SpeakingModelSentenceItem } from "@/components/speaking-practice/SpeakingModelSentenceItem";
import { SpeakingCombinedSpeechPlayer } from "@/components/speaking-practice/SpeakingCombinedSpeechPlayer";
import { useSpeakingPracticeDetail } from "@/hooks/useSpeakingPractice";
import { formatDateOnly, countWords } from "@/lib/utils";

interface AdminSpeakingPracticeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminSpeakingPracticeDetailPage({
  params,
}: AdminSpeakingPracticeDetailPageProps) {
  const { id } = use(params);
  const { data: set, isLoading } = useSpeakingPracticeDetail(id);

  const [activeSentenceAudio, setActiveSentenceAudio] = useState<string | null>(null);

  const combinedSpeech = useMemo(() => {
    return (
      set?.modelAnswer?.sections
        ?.map((s) => s.english)
        .filter(Boolean)
        .join(" ") || ""
    );
  }, [set]);

  const combinedSpeechVi = useMemo(() => {
    return (
      set?.modelAnswer?.sections
        ?.map((s) => s.vietnamese)
        .filter(Boolean)
        .join(" ") || ""
    );
  }, [set]);

  const wordCount = useMemo(() => {
    return countWords(combinedSpeech);
  }, [combinedSpeech]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-base text-muted-foreground font-medium">
          Đang tải chi tiết đề thi luyện nói...
        </p>
      </div>
    );
  }

  if (!set) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-4">
        <p className="text-lg font-semibold text-foreground">
          Không tìm thấy bài thi luyện nói hoặc đề thi đã bị xóa.
        </p>
        <Link href="/admin/speaking-practice">
          <Button variant="outline" size="sm" className="gap-2 rounded-xl text-sm">
            <ArrowLeft className="size-4" />
            <span>Quay lại danh sách đề thi</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        backHref="/admin/speaking-practice"
        backLabel="Quay lại danh sách đề thi"
        title={set.title}
        icon={Mic}
        description="Đề thi luyện nói miêu tả tranh TOEIC Speaking Part 2 kèm cấu trúc câu mẫu chi tiết."
        badges={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 text-xs md:text-sm font-semibold px-3 py-1 rounded-lg"
            >
              {set.topicName || "Chưa phân loại"}
            </Badge>
            <Badge
              variant="secondary"
              className="text-xs md:text-sm font-medium px-3 py-1 rounded-lg"
            >
              5 câu mẫu Part 2
            </Badge>
            <Badge
              variant="outline"
              className="text-xs md:text-sm font-normal text-muted-foreground gap-1.5 px-3 py-1 rounded-lg"
            >
              <Calendar className="size-3.5" />
              <span>Ngày tạo: {set.createdAt ? formatDateOnly(set.createdAt, "-") : "—"}</span>
            </Badge>
          </div>
        }
        actions={
          <div className="flex items-center gap-2.5">
            <Link href={`/speaking-practice?id=${set.id}`} target="_blank">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 rounded-xl h-10 px-4 text-sm font-medium cursor-pointer"
              >
                <ExternalLink className="size-4" />
                <span>Mở màn luyện tập</span>
              </Button>
            </Link>
            <Link href={`/admin/speaking-practice/${set.id}/edit`}>
              <Button
                size="sm"
                className="gap-2 rounded-xl h-10 px-4 text-sm font-semibold cursor-pointer shadow-xs"
              >
                <Pencil className="size-4" />
                <span>Chỉnh sửa đề thi</span>
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <Card className="rounded-2xl border-border/80 shadow-xs overflow-hidden">
            <div className="relative aspect-4/3 w-full bg-muted border-b border-border/60">
              <Image
                src={set.imageUrl || "/images/speaking-demo.jpg"}
                alt={set.title}
                fill
                className="object-cover"
                unoptimized
              />
              <div className="absolute top-3 left-3">
                <Badge className="bg-background/90 backdrop-blur-md text-foreground font-semibold px-3 py-1 border border-border/50 text-xs shadow-xs">
                  {set.topicName || "Chưa phân loại"}
                </Badge>
              </div>
            </div>

            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3.5 text-center">
                <div className="p-3.5 rounded-xl bg-muted/30 border border-border/60">
                  <div className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground mb-1">
                    <Clock className="size-4 text-amber-500" />
                    <span>Chuẩn bị</span>
                  </div>
                  <span className="text-2xl font-black text-foreground">
                    {set.prepTimeTotal}s
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-muted/30 border border-border/60">
                  <div className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground mb-1">
                    <Mic className="size-4 text-rose-500" />
                    <span>Trả lời</span>
                  </div>
                  <span className="text-2xl font-black text-foreground">
                    {set.speakTimeTotal}s
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm text-muted-foreground pt-1">
                <div className="flex items-center justify-between py-1.5 border-b border-border/40">
                  <span>Tổng số câu mẫu:</span>
                  <span className="font-semibold text-foreground">
                    {set.modelAnswer?.sections?.length || 5} câu
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-border/40">
                  <span>Dung lượng từ bài mẫu:</span>
                  <span className="font-semibold text-foreground">
                    ~{wordCount} từ
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span>Ngày khởi tạo:</span>
                  <span className="font-semibold text-foreground">
                    {set.createdAt ? formatDateOnly(set.createdAt, "-") : "—"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <SpeakingCombinedSpeechPlayer
            englishText={combinedSpeech}
            vietnameseText={combinedSpeechVi}
            audioUrl={set.modelAnswer?.fullAudioUrl}
          />
        </div>

        <div className="lg:col-span-7 space-y-5">
          <Card className="rounded-2xl border-border/80 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
                <Sparkles className="size-4.5 text-primary" />
                <span>Từ khóa gợi ý chuẩn bị 45s</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4.5 space-y-4 text-sm">
              <div className="space-y-2">
                <div className="font-semibold text-foreground flex items-center gap-2">
                  <User className="size-4 text-blue-500" />
                  <span>1. Đối tượng người:</span>
                </div>
                <div className="space-y-1.5 pl-6">
                  {set.brainstormGuide?.subjects?.length ? (
                    set.brainstormGuide.subjects.map((sub) => (
                      <div key={sub.id} className="text-sm leading-relaxed">
                        <strong className="text-foreground">{sub.label}:</strong>{" "}
                        <span className="text-muted-foreground">{sub.desc}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Chưa có gợi ý người</span>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-border/40">
                <div className="font-semibold text-foreground flex items-center gap-2">
                  <Package className="size-4 text-amber-500" />
                  <span>2. Đồ vật:</span>
                </div>
                <div className="flex flex-wrap gap-2 pl-6">
                  {set.brainstormGuide?.objects?.length ? (
                    set.brainstormGuide.objects.map((obj, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="text-xs sm:text-sm font-medium px-2.5 py-1 rounded-lg"
                      >
                        {obj}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Chưa có đồ vật</span>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-border/40">
                <div className="font-semibold text-foreground flex items-center gap-2">
                  <MapPin className="size-4 text-emerald-500" />
                  <span>3. Bối cảnh & vị trí:</span>
                </div>
                <div className="flex flex-wrap gap-2 pl-6">
                  {set.brainstormGuide?.places?.length ? (
                    set.brainstormGuide.places.map((place, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="text-xs sm:text-sm font-medium px-2.5 py-1 rounded-lg border-border/70"
                      >
                        {place}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Chưa có vị trí</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 pb-1">
              <h2 className="text-lg md:text-xl font-bold text-foreground flex items-center gap-2.5">
                <Layers className="size-5 text-primary" />
                <span>Cấu trúc 5 câu mẫu chuẩn TOEIC</span>
              </h2>
            </div>

          <div className="space-y-3.5">
            {set.modelAnswer?.sections?.map((section) => (
              <SpeakingModelSentenceItem
                key={section.type}
                section={section}
                isActiveAudio={activeSentenceAudio === section.type}
                onToggleAudio={() =>
                  setActiveSentenceAudio(
                    activeSentenceAudio === section.type ? null : section.type
                  )
                }
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);
}
