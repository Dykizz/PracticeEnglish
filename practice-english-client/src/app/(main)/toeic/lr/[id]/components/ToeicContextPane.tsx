"use client";

/* eslint-disable @next/next/no-img-element */
import { useState, useMemo, useEffect } from "react";
import { TOEIC_PART_CONFIGS } from "@/types/toeic";
import {
  ToeicExamGroupDto,
  ToeicTranscriptSentenceDto,
} from "@/types/toeic-dto";
import ToeicAudioPlayer from "./ToeicAudioPlayer";
import ToeicHtmlStimulus from "./ToeicHtmlStimulus";
import ToeicImageStimulus from "./ToeicImageStimulus";
import {
  EvidenceRef,
  buildEvidenceMap,
  getEvidenceColor,
  pickEvidenceForSentence,
} from "../constants/evidence-colors";
import ToeicMultiEvidencePill from "./ToeicMultiEvidencePill";
import {
  FileText,
  Languages,
  Headphones,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ToeicContextPaneProps {
  group: ToeicExamGroupDto;
  isContinuousSimulation?: boolean;
  examAudioUrl?: string;
  audioVolume?: number;
  isPracticeMode?: boolean;
  isAnswersRevealed?: boolean;
  focusedEvidenceQNum?: number | null;
  onSelectQuestion?: (qNum: number) => void;
  onListeningAudioEnded?: () => void;
}

/**
 * Render structured memo / email header cleanly without visual clutter
 */
function renderStructuredHeader(
  sentence: ToeicTranscriptSentenceDto,
  isBilingual: boolean
) {
  const text = sentence.englishText;
  const viText = sentence.vietnameseText || "";

  if (text.startsWith("SUBJECT:")) {
    const subjectEn = text.replace("SUBJECT:", "").trim();
    const subjectVi = viText.replace(/^CHỦ ĐỀ:|^TIÊU ĐỀ:|^SUBJECT:/i, "").trim();

    return (
      <div
        key={sentence.id}
        id={`sentence-${sentence.id}`}
        className="p-3 rounded-none bg-muted/40 border border-border/70 mb-3 text-xs"
      >
        <span className="font-bold text-primary mr-1.5 font-mono">SUBJECT:</span>
        <span className="font-semibold text-foreground">{subjectEn}</span>
        {isBilingual && subjectVi && (
          <span className="block text-2xs text-muted-foreground mt-0.5">
            ↳ {subjectVi}
          </span>
        )}
      </div>
    );
  }

  // Tách các trường thông tin đầu thư (TO / FROM / DATE)
  if (text.includes("|")) {
    const fields = text.split("|").map((f) => f.trim());
    return (
      <div
        key={sentence.id}
        id={`sentence-${sentence.id}`}
        className="p-3 rounded-none bg-muted/30 border border-border/70 mb-3 text-xs flex flex-wrap gap-x-4 gap-y-1 font-mono text-muted-foreground"
      >
        {fields.map((f, i) => {
          const [label, ...val] = f.split(":");
          return (
            <span key={i} className="text-foreground">
              <strong className="text-muted-foreground font-bold">{label?.trim()}:</strong>{" "}
              {val.join(":")?.trim()}
            </span>
          );
        })}
      </div>
    );
  }

  if (text.startsWith("Dear ")) {
    return (
      <div
        key={sentence.id}
        id={`sentence-${sentence.id}`}
        className="font-medium text-xs sm:text-sm text-foreground/90 py-1 mb-2"
      >
        <span>{text}</span>
        {isBilingual && viText && (
          <span className="block text-2xs text-muted-foreground italic mt-0.5">
            ↳ {viText}
          </span>
        )}
      </div>
    );
  }

  return null;
}

/**
 * Clean, simple, readable sentence rendering
 */
function renderSentence(
  sentence: ToeicTranscriptSentenceDto,
  isBilingual: boolean,
  evidenceRefs?: EvidenceRef[],
  focusedEvidenceQNum?: number | null,
  onSelectQuestion?: (qNum: number) => void,
  forceBlock = false
) {
  const evidenceInfo = pickEvidenceForSentence(evidenceRefs, focusedEvidenceQNum);
  const evidenceColor = evidenceInfo
    ? getEvidenceColor(evidenceInfo.primary.colorIndex)
    : null;

  const evidenceTitle = evidenceInfo
    ? `Dẫn chứng câu ${evidenceInfo.allRefs.map((r) => r.questionNumber).join(", ")}`
    : undefined;

  const highlightClass = evidenceInfo
    ? cn(
        "rounded px-1 py-0.5 box-decoration-clone transition-colors cursor-pointer",
        evidenceInfo.isFocused
          ? evidenceColor?.highlightActive
          : evidenceColor?.highlight
      )
    : undefined;

  const isHeader =
    sentence.englishText.includes("|") ||
    sentence.englishText.startsWith("SUBJECT:") ||
    sentence.englishText.startsWith("MEMORANDUM") ||
    sentence.englishText.startsWith("FOR IMMEDIATE RELEASE") ||
    sentence.englishText.startsWith("Dear ");

  if (isHeader) {
    const structured = renderStructuredHeader(sentence, isBilingual);
    if (structured) {
      if (!evidenceInfo) return structured;
      return (
        <div
          key={sentence.id}
          id={`sentence-${sentence.id}`}
          onClick={() => onSelectQuestion?.(evidenceInfo.primary.questionNumber)}
          title={evidenceTitle}
          className={cn(
            "rounded-md px-1.5 py-0.5 transition-colors cursor-pointer",
            evidenceInfo.isFocused
              ? evidenceColor?.highlightActive
              : evidenceColor?.highlight
          )}
        >
          {structured}
        </div>
      );
    }
  }

  const showSpeaker =
    Boolean(sentence.speaker) && !/^Speaker(?:\s+\d+)?$/i.test(sentence.speaker!.trim());

  if (forceBlock || (isBilingual && sentence.vietnameseText)) {
    return (
      <div
        key={sentence.id}
        id={`sentence-${sentence.id}`}
        onClick={() =>
          evidenceInfo && onSelectQuestion?.(evidenceInfo.primary.questionNumber)
        }
        title={evidenceTitle}
        className={cn("mb-2.5 leading-relaxed", evidenceInfo && "cursor-pointer")}
      >
        <p className="text-[14.5px] sm:text-[15.5px] font-normal text-foreground leading-relaxed">
          {evidenceInfo && evidenceInfo.allRefs.length > 0 && (
            <ToeicMultiEvidencePill
              refs={evidenceInfo.allRefs}
              focusedEvidenceQNum={focusedEvidenceQNum}
              onSelectQuestion={onSelectQuestion}
            />
          )}
          {showSpeaker && (
            <strong className="text-primary font-semibold mr-1.5 text-xs">
              {sentence.speaker}:
            </strong>
          )}
          <span className={highlightClass}>{sentence.englishText}</span>
        </p>
        {isBilingual && sentence.vietnameseText && (
          <p className="text-xs sm:text-[13px] text-muted-foreground mt-0.5 font-sans leading-normal">
            ↳ {sentence.vietnameseText}
          </p>
        )}
      </div>
    );
  }

  return (
    <span
      key={sentence.id}
      id={`sentence-${sentence.id}`}
      onClick={() =>
        evidenceInfo && onSelectQuestion?.(evidenceInfo.primary.questionNumber)
      }
      title={evidenceTitle}
      className={cn(
        "inline mr-1.5 text-[14.5px] sm:text-[15.5px] selection:bg-amber-400/30 leading-relaxed",
        highlightClass || "transition-colors rounded px-0.5"
      )}
    >
      {evidenceInfo && evidenceInfo.allRefs.length > 0 && (
        <ToeicMultiEvidencePill
          refs={evidenceInfo.allRefs}
          focusedEvidenceQNum={focusedEvidenceQNum}
          onSelectQuestion={onSelectQuestion}
        />
      )}
      {showSpeaker && (
        <strong className="font-sans font-semibold text-primary mr-1 text-xs">
          {sentence.speaker}:
        </strong>
      )}
      {sentence.englishText}{" "}
    </span>
  );
}

export default function ToeicContextPane({
  group,
  isContinuousSimulation = false,
  examAudioUrl,
  audioVolume = 0.8,
  isPracticeMode = false,
  isAnswersRevealed = false,
  focusedEvidenceQNum = null,
  onSelectQuestion,
  onListeningAudioEnded,
}: ToeicContextPaneProps) {
  const partNumber = group.partNumber;
  const [isBilingualActive, setIsBilingualActive] = useState<boolean>(true);

  const fontClass = "text-sm sm:text-base leading-relaxed";
  const audio = group.audioUrl || examAudioUrl;

  const hasBilingualContent =
    (group.documents?.length ?? 0) > 0 ||
    (group.transcriptSentences?.length ?? 0) > 0;
  const showBilingualToggle =
    isPracticeMode && isAnswersRevealed && partNumber !== 5 && hasBilingualContent;
  const showEvidence =
    isPracticeMode &&
    isAnswersRevealed &&
    (partNumber === 2 || partNumber === 3 || partNumber === 4 || partNumber === 6 || partNumber === 7);

  const evidenceMap = useMemo(() => {
    if (!showEvidence) return {};
    return buildEvidenceMap(group.questions);
  }, [showEvidence, group.questions]);

  useEffect(() => {
    if (!showEvidence || !focusedEvidenceQNum) return;
    const targetQ = group.questions.find(
      (q) => q.questionNumber === focusedEvidenceQNum
    );
    const firstSentenceId = targetQ?.evidenceSentenceIds?.[0];
    if (!firstSentenceId) return;

    const el = document.getElementById(`sentence-${firstSentenceId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusedEvidenceQNum, showEvidence, group.questions]);

  return (
    <div
      className={cn(
        "w-full h-full overflow-y-auto p-3 sm:p-5 lg:p-6 space-y-4 bg-card/30",
        isAnswersRevealed && "select-text"
      )}
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/60">
        <span className="font-semibold text-foreground/90">
          {TOEIC_PART_CONFIGS[partNumber]?.name || `Part ${partNumber}`}
        </span>

        {showBilingualToggle && (
          <div className="inline-flex items-center p-0.5 rounded-lg bg-muted/80 border border-border/80 shadow-2xs">
            <button
              type="button"
              onClick={() => setIsBilingualActive(false)}
              className={cn(
                "px-2.5 py-0.5 rounded-md text-2xs font-semibold transition-all cursor-pointer",
                !isBilingualActive
                  ? "bg-card text-foreground shadow-2xs font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Văn bản gốc
            </button>
            <button
              type="button"
              onClick={() => setIsBilingualActive(true)}
              className={cn(
                "px-2.5 py-0.5 rounded-md text-2xs font-semibold transition-all cursor-pointer flex items-center gap-1",
                isBilingualActive
                  ? "bg-primary text-primary-foreground shadow-2xs font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Languages className="size-3" />
              <span>Song ngữ</span>
            </button>
          </div>
        )}
      </div>

      {audio && partNumber <= 4 && (
        <ToeicAudioPlayer
          audioUrl={audio}
          isContinuousSimulation={isContinuousSimulation}
          autoPlay={isContinuousSimulation || (isPracticeMode && !isAnswersRevealed)}
          volume={audioVolume}
          onEnded={isContinuousSimulation ? onListeningAudioEnded : undefined}
        />
      )}

      {partNumber === 1 && group.imageUrl && (
        <div className="space-y-3">
          <div className="max-w-lg mx-auto">
            <img
              src={group.imageUrl}
              alt="Part 1 Photograph"
              className="w-full object-contain block"
            />
          </div>
          <p className="text-2xs text-center text-muted-foreground italic">
            Nhìn bức ảnh trên và nghe 4 câu miêu tả (A, B, C, D) trong audio để chọn câu đúng nhất.
          </p>
        </div>
      )}

      {partNumber >= 1 && partNumber <= 4 && (
        <div className="space-y-4">
          {partNumber === 2 && !showBilingualToggle && (
            <div className="py-6 px-4 text-center max-w-sm mx-auto">
              <p className="text-xs text-muted-foreground/80 leading-relaxed">
                Nghe câu hỏi và 3 câu phản hồi (A, B, C) trong audio để chọn câu đúng nhất.
              </p>
            </div>
          )}

          {(partNumber === 3 || partNumber === 4) && group.imageUrl && (
            <ToeicImageStimulus
              imageUrl={group.imageUrl}
              imageAlt={group.imageAlt || "Reference graphic"}
              evidenceRegions={group.evidenceRegions}
              evidenceMap={evidenceMap}
              focusedEvidenceQNum={focusedEvidenceQNum}
              showEvidence={showEvidence}
              onSelectQuestion={onSelectQuestion}
            />
          )}

          {showBilingualToggle && group.transcriptSentences && group.transcriptSentences.length > 0 && (
            <div className="rounded-none border border-border/80 bg-card p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-xs text-primary pb-1.5 border-b border-border/60">
                <Headphones className="size-3.5" />
                <span>
                  {partNumber === 1
                    ? "Lời thoại mô tả tranh (Transcript)"
                    : partNumber === 2
                      ? "Lời thoại câu hỏi & phản hồi (Transcript)"
                      : partNumber === 3
                        ? "Lời thoại đoạn hội thoại (Transcript)"
                        : "Lời thoại bài nói chuyện (Transcript)"}
                </span>
              </div>
              <div className="space-y-2.5">
                {group.transcriptSentences.map((s) =>
                  renderSentence(
                    s,
                    isBilingualActive,
                    evidenceMap[s.id],
                    focusedEvidenceQNum,
                    onSelectQuestion,
                    true
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {partNumber === 5 && (
        <div className="py-8 px-4 space-y-4 max-w-md mx-auto">
          <p className="text-xs text-muted-foreground/80 leading-relaxed text-center">
            Chọn phương án đúng nhất (A, B, C, D) ở cột bên phải để hoàn thành câu.
          </p>
        </div>
      )}

      {(partNumber === 6 || partNumber === 7) && (
        <div className="space-y-6">
          {group.documents && group.documents.length > 0 ? (
            <div className="bg-card rounded-none border border-border/80 p-5 sm:p-7 lg:p-8 shadow-xs space-y-6">
              {group.documents.map((doc, pIdx) => (
                <div key={doc.id || pIdx} className="space-y-4">
                  {pIdx > 0 && (
                    <div className="py-2" aria-hidden="true">
                      <div className="w-full border-t border-border/70" />
                    </div>
                  )}

                  {doc.imageUrl && (
                    <ToeicImageStimulus
                      imageUrl={doc.imageUrl}
                      imageAlt={doc.imageAlt || doc.title || "Passage graphic"}
                      evidenceRegions={doc.evidenceRegions}
                      evidenceMap={evidenceMap}
                      focusedEvidenceQNum={focusedEvidenceQNum}
                      showEvidence={showEvidence}
                      onSelectQuestion={onSelectQuestion}
                    />
                  )}

                  {doc.contentHtmlEn ? (
                    <div className="space-y-4">
                      <ToeicHtmlStimulus
                        htmlContent={doc.contentHtmlEn}
                        evidenceMap={evidenceMap}
                        focusedEvidenceQNum={focusedEvidenceQNum}
                        onSelectQuestion={onSelectQuestion}
                      />

                      {showBilingualToggle && isBilingualActive && (
                        doc.contentHtmlVi ? (
                          <div className="pt-3 border-t border-border/60 space-y-2">
                            <div className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground">
                              <Languages className="size-3.5 text-primary" />
                              <span>Bản dịch tiếng Việt</span>
                            </div>
                            <ToeicHtmlStimulus
                              htmlContent={doc.contentHtmlVi}
                              evidenceMap={evidenceMap}
                              focusedEvidenceQNum={focusedEvidenceQNum}
                              onSelectQuestion={onSelectQuestion}
                              sentenceIdPrefix="sentence-vi-"
                            />
                          </div>
                        ) : doc.sentences && doc.sentences.length > 0 ? (
                          <div className="pt-3 border-t border-border/60 space-y-2.5">
                            <div className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground">
                              <Languages className="size-3.5 text-primary" />
                              <span>Bản dịch song ngữ theo câu</span>
                            </div>
                            <div className="space-y-2">
                              {doc.sentences.map((sentence) => {
                                const evInfo = pickEvidenceForSentence(
                                  evidenceMap[sentence.id],
                                  focusedEvidenceQNum
                                );
                                const evColor = evInfo
                                  ? getEvidenceColor(evInfo.primary.colorIndex)
                                  : null;

                                return (
                                  <div
                                    key={sentence.id}
                                    onClick={() =>
                                      evInfo &&
                                      onSelectQuestion?.(evInfo.primary.questionNumber)
                                    }
                                    className={cn(
                                      "text-xs leading-relaxed rounded-none px-2 py-1.5 bg-muted/30",
                                      evInfo && "cursor-pointer",
                                      evInfo &&
                                        (evInfo.isFocused
                                          ? evColor?.highlightActive
                                          : evColor?.highlight)
                                    )}
                                  >
                                    <p className="font-medium text-foreground">
                                      {evInfo && evInfo.allRefs.length > 0 && (
                                        <ToeicMultiEvidencePill
                                          refs={evInfo.allRefs}
                                          focusedEvidenceQNum={focusedEvidenceQNum}
                                          onSelectQuestion={onSelectQuestion}
                                        />
                                      )}
                                      {sentence.englishText}
                                    </p>
                                    {sentence.vietnameseText && (
                                      <p className="text-muted-foreground mt-0.5">
                                        ↳ {sentence.vietnameseText}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  ) : (
                    <div className={cn("space-y-2 text-foreground/90", fontClass)}>
                      {doc.sentences && doc.sentences.length > 0 ? (
                        doc.sentences.map((sentence) =>
                          renderSentence(
                            sentence,
                            showBilingualToggle && isBilingualActive,
                            evidenceMap[sentence.id],
                            focusedEvidenceQNum,
                            onSelectQuestion
                          )
                        )
                      ) : (
                        <p className="whitespace-pre-line leading-relaxed font-sans font-medium">
                          {doc.content}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : group.transcriptSentences && group.transcriptSentences.length > 0 ? (
            <div className="bg-card rounded-none border border-border/80 p-5 sm:p-7 lg:p-8 shadow-xs space-y-4">
              <div className={cn("space-y-2 text-foreground/90 leading-relaxed", fontClass)}>
                {group.transcriptSentences.map((sentence) =>
                  renderSentence(
                    sentence,
                    showBilingualToggle && isBilingualActive,
                    evidenceMap[sentence.id],
                    focusedEvidenceQNum,
                    onSelectQuestion
                  )
                )}
              </div>
            </div>
          ) : group.passageText ? (
            <div className="bg-card rounded-none border border-border/80 p-5 sm:p-7 lg:p-8 shadow-xs leading-relaxed text-foreground/90">
              <p className={cn("whitespace-pre-line font-sans font-medium", fontClass)}>{group.passageText}</p>
            </div>
          ) : (
            <div className="bg-card rounded-none border border-dashed border-border/80 p-6 text-center text-muted-foreground text-xs">
              <FileText className="size-6 mx-auto mb-2 text-muted-foreground/60" />
              Đang tải nội dung văn bản cho chùm câu hỏi...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
