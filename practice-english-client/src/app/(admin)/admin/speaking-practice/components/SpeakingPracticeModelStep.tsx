"use client";

import { useState } from "react";
import {
  Volume2,
  Sparkles,
  Loader2,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import {
  SpeakingModelAnswer,
  SpeakingModelSentence,
} from "@/types/speaking-practice";
import {
  useBulkSynthesizeSpeakingSentences,
  useSynthesizeSpeakingSentence,
  useSynthesizeFullAudio,
} from "@/hooks/useSpeakingPractice";
import {
  updateSectionField,
  addPhoneticTagToSection,
  updatePhoneticTagInSection,
  deletePhoneticTagFromSection,
} from "@/lib/speaking-practice-helpers";
import { countWords } from "@/lib/utils";
import { toast } from "sonner";

export interface SpeakingPracticeModelStepProps {
  data: SpeakingModelAnswer;
  onChange: (data: SpeakingModelAnswer) => void;
}

export function SpeakingPracticeModelStep({
  data,
  onChange,
}: SpeakingPracticeModelStepProps) {
  const { sections, fullAudioUrl } = data;
  const [activeAudioIndex, setActiveAudioIndex] = useState<number | null>(null);
  const [generatingSentenceIndex, setGeneratingSentenceIndex] = useState<number | null>(null);

  const bulkSynthesizeMutation = useBulkSynthesizeSpeakingSentences();
  const singleSynthesizeMutation = useSynthesizeSpeakingSentence();
  const fullAudioSynthesizeMutation = useSynthesizeFullAudio();

  const handleSetFullAudioUrl = (url: string) => {
    onChange({ ...data, fullAudioUrl: url });
  };

  const handleUpdateSection = <K extends keyof SpeakingModelSentence>(
    index: number,
    field: K,
    value: SpeakingModelSentence[K]
  ) => {
    onChange({
      ...data,
      sections: updateSectionField(sections, index, field, value),
    });
  };

  const handleAddPhoneticTag = (sectionIndex: number) => {
    onChange({
      ...data,
      sections: addPhoneticTagToSection(sections, sectionIndex),
    });
  };

  const handleUpdatePhoneticTag = (
    sectionIndex: number,
    tagIndex: number,
    field: "label" | "note",
    value: string
  ) => {
    onChange({
      ...data,
      sections: updatePhoneticTagInSection(
        sections,
        sectionIndex,
        tagIndex,
        field,
        value
      ),
    });
  };

  const handleDeletePhoneticTag = (sectionIndex: number, tagIndex: number) => {
    onChange({
      ...data,
      sections: deletePhoneticTagFromSection(sections, sectionIndex, tagIndex),
    });
  };

  const handleGenerateSingleSentenceAudio = async (index: number) => {
    const sec = sections[index];
    if (!sec || !sec.english.trim()) {
      toast.error(`Câu "${sec?.label || index + 1}" chưa có nội dung tiếng Anh.`);
      return;
    }

    try {
      setGeneratingSentenceIndex(index);
      const res = await singleSynthesizeMutation.mutateAsync({
        text: sec.english,
        type: sec.type,
        index,
      });

      if (res?.audioUrl) {
        handleUpdateSection(index, "audioUrl", res.audioUrl);
        toast.success(`Đã sinh xong audio cho "${sec.label}"!`);
      }
    } finally {
      setGeneratingSentenceIndex(null);
    }
  };

  const handleGenerateFullAudio = async () => {
    const fullScript = sections
      .map((s) => s.english.trim())
      .filter(Boolean)
      .join(" ");

    if (!fullScript) {
      toast.error(
        "Vui lòng nhập nội dung tiếng Anh cho các câu mẫu trước khi sinh audio tổng."
      );
      return;
    }

    try {
      const url = await fullAudioSynthesizeMutation.mutateAsync(fullScript);
      if (url) {
        handleSetFullAudioUrl(url);
        toast.success("Đã sinh thành công audio bài đọc tổng hợp!");
      }
    } catch {
    }
  };

  const handleBulkGenerateAudio = async () => {
    const hasAnyText = sections.some((s) => s.english.trim());
    if (!hasAnyText) {
      toast.error(
        "Vui lòng nhập nội dung tiếng Anh cho các câu mẫu trước khi sinh audio hàng loạt."
      );
      return;
    }

    try {
      const res = await bulkSynthesizeMutation.mutateAsync(sections);
      const updatedSectionsList: { index: number; audioUrl?: string }[] =
        Array.isArray(res) ? res : res?.sections || [];
      const newFullAudioUrl = Array.isArray(res)
        ? undefined
        : res?.fullAudioUrl;

      let successCount = 0;
      const updated = [...sections];
      updatedSectionsList.forEach(({ index, audioUrl }) => {
        if (audioUrl) {
          updated[index] = { ...updated[index], audioUrl };
          successCount++;
        }
      });

      onChange({
        ...data,
        sections: updated,
        fullAudioUrl: newFullAudioUrl || fullAudioUrl,
      });

      toast.success(
        `Đã sinh song song thành công ${successCount} câu mẫu${
          newFullAudioUrl ? " và audio bài đọc tổng" : ""
        }!`
      );
    } catch {
    }
  };

  const fullModelScript = sections
    .map((s) => s.english.trim())
    .filter(Boolean)
    .join(" ");

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs">
      <CardHeader className="pb-4 border-b border-border/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-foreground">
              <Volume2 className="size-5 text-primary" />
              Khung 5 câu bài mẫu & Ngữ âm (Chuẩn 30 giây TOEIC Part 2)
            </CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Sinh audio chuẩn Native Kokoro TTS (Opus) lưu trữ trực tiếp lên Cloudflare R2
            </p>
          </div>

          <Button
            type="button"
            variant="default"
            size="sm"
            disabled={
              bulkSynthesizeMutation.isPending ||
              generatingSentenceIndex !== null ||
              fullAudioSynthesizeMutation.isPending
            }
            onClick={handleBulkGenerateAudio}
            className="rounded-xl h-10 px-4 text-xs sm:text-sm font-semibold gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-primary hover:from-emerald-700 hover:to-primary text-white shadow-xs cursor-pointer transition-all shrink-0"
          >
            {bulkSynthesizeMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin text-white" />
                <span>Đang sinh các audio</span>
              </>
            ) : (
              <>
                <Sparkles className="size-4 text-amber-300 fill-amber-300" />
                <span>Sinh audio hàng loạt </span>
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        <div className="p-4 rounded-2xl border border-primary/20 bg-primary/5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Volume2 className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-foreground">
                    Audio bài đọc mẫu hoàn chỉnh
                  </span>
                  {fullAudioUrl ? (
                    <Badge
                      variant="outline"
                      className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1 font-semibold"
                    >
                      <CheckCircle2 className="size-3" />
                      Đã có audio
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs text-muted-foreground border-border">
                      Chưa có audio
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Đoạn đọc nối tiếp toàn bộ 5 câu mẫu (khoảng 30 giây) giúp học viên luyện nói trôi chảy
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={
                  fullAudioSynthesizeMutation.isPending || bulkSynthesizeMutation.isPending
                }
                onClick={handleGenerateFullAudio}
                className="rounded-xl h-8.5 px-3 text-xs font-semibold gap-1.5 cursor-pointer bg-card hover:bg-muted"
              >
                {fullAudioSynthesizeMutation.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin text-primary" />
                    <span>Đang sinh audio...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-3.5 text-primary" />
                    <span>{fullAudioUrl ? "Sinh lại audio tổng" : "Sinh audio tổng"}</span>
                  </>
                )}
              </Button>

              {fullAudioUrl && (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    handleSetFullAudioUrl("");
                    toast.success("Đã gỡ audio bài đọc tổng.");
                  }}
                  className="size-8.5 p-0 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer"
                  title="Gỡ audio bài đọc tổng"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          </div>

          {fullAudioUrl && (
            <div className="pt-1">
              <AudioPlayer
                src={fullAudioUrl}
                text={fullModelScript}
                variant="full"
                showSpeedControl
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          {sections.map((section, secIdx) => (
            <div
              key={section.type}
              className="p-5 rounded-2xl border border-border/70 bg-card space-y-4 shadow-2xs transition-all hover:border-border"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-sm font-bold px-3 py-1 rounded-lg">
                    {section.label}
                  </Badge>
                  {section.audioUrl ? (
                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs font-semibold gap-1">
                      <CheckCircle2 className="size-3" /> Đã có audio
                    </Badge>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={
                      bulkSynthesizeMutation.isPending || generatingSentenceIndex === secIdx
                    }
                    onClick={() => handleGenerateSingleSentenceAudio(secIdx)}
                    className="rounded-xl text-xs font-semibold gap-1.5 h-8.5 px-3 cursor-pointer shadow-2xs"
                  >
                    {generatingSentenceIndex === secIdx ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin text-primary" />
                        <span>Đang sinh...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="size-3.5 text-amber-500" />
                        <span>{section.audioUrl ? "Sinh lại audio" : "Sinh audio câu này"}</span>
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="xs"
                    variant={activeAudioIndex === secIdx ? "default" : "outline"}
                    onClick={() =>
                      setActiveAudioIndex(activeAudioIndex === secIdx ? null : secIdx)
                    }
                    className="rounded-xl text-xs font-semibold gap-1.5 h-8.5 px-3 cursor-pointer"
                  >
                    <Volume2 className="size-3.5" />
                    <span>{activeAudioIndex === secIdx ? "Ẩn player" : "Nghe thử"}</span>
                  </Button>

                  {section.audioUrl && (
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() => {
                        handleUpdateSection(secIdx, "audioUrl", undefined);
                        toast.success(`Đã gỡ audio của "${section.label}".`);
                      }}
                      className="size-8.5 p-0 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer"
                      title="Gỡ audio câu này"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              {activeAudioIndex === secIdx && (
                <div className="p-3 rounded-xl bg-muted/40 border border-primary/20 animate-in fade-in duration-150">
                  <AudioPlayer
                    src={section.audioUrl || null}
                    text={section.english}
                    variant="inline"
                    autoPlay
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm sm:text-base font-semibold text-foreground/90">
                    Câu Tiếng Anh ({countWords(section.english)} từ):
                  </label>
                  <Textarea
                    value={section.english}
                    onChange={(e) => handleUpdateSection(secIdx, "english", e.target.value)}
                    rows={2}
                    className="text-base md:text-base rounded-xl leading-relaxed p-3.5 font-semibold text-foreground"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm sm:text-base font-semibold text-foreground/90">
                    Dịch Tiếng Việt:
                  </label>
                  <Textarea
                    value={section.vietnamese}
                    onChange={(e) =>
                      handleUpdateSection(secIdx, "vietnamese", e.target.value)
                    }
                    rows={2}
                    className="text-base md:text-base rounded-xl leading-relaxed p-3.5 text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-sm sm:text-base font-semibold text-foreground/90">
                    Phiên âm IPA quốc tế:
                  </label>
                  <Input
                    value={section.ipa || ""}
                    onChange={(e) => handleUpdateSection(secIdx, "ipa", e.target.value)}
                    placeholder="/ðɪs‿ɪz‿ə ˈpɪktʃər.../"
                    className="h-11 px-3.5 text-base md:text-base rounded-xl font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm sm:text-base font-semibold text-foreground/90">
                    Từ khóa nhấn giọng (cách nhau bởi dấu phẩy):
                  </label>
                  <Input
                    value={section.stressedWords.join(", ")}
                    onChange={(e) =>
                      handleUpdateSection(
                        secIdx,
                        "stressedWords",
                        e.target.value
                          .split(",")
                          .map((w) => w.trim())
                          .filter(Boolean)
                      )
                    }
                    placeholder="VD: picture, people, sitting, outdoors"
                    className="h-11 px-3.5 text-base md:text-base rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-border/40">
                <div className="flex items-center justify-between">
                  <span className="text-sm sm:text-base font-semibold text-foreground/85">
                    Mẹo nối âm & biến âm:
                  </span>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => handleAddPhoneticTag(secIdx)}
                    className="text-sm md:text-base font-semibold h-8 px-3 text-primary hover:text-primary cursor-pointer"
                  >
                    + Thêm mẹo nối âm
                  </Button>
                </div>

                <div className="space-y-2">
                  {section.phoneticTags.map((tag, tagIdx) => (
                    <div key={tagIdx} className="flex items-center gap-2.5">
                      <Input
                        value={tag.label}
                        onChange={(e) =>
                          handleUpdatePhoneticTag(secIdx, tagIdx, "label", e.target.value)
                        }
                        placeholder="Nhãn: VD: sitting‿on"
                        className="w-48 h-10 px-3.5 rounded-xl text-base font-semibold"
                      />
                      <Input
                        value={tag.note}
                        onChange={(e) =>
                          handleUpdatePhoneticTag(secIdx, tagIdx, "note", e.target.value)
                        }
                        placeholder="Ghi chú: VD: Nối âm /ŋ/ sang /ɑːn/..."
                        className="flex-1 h-10 px-3.5 rounded-xl text-base"
                      />
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        onClick={() => handleDeletePhoneticTag(secIdx, tagIdx)}
                        className="size-9 p-0 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer"
                      >
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
