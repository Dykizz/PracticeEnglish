"use client";

import { useState, useMemo, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { ArticleDetailDto } from "@/types/article";
import { groupSentencesIntoParagraphs } from "@/lib/sentence-splitter";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/useIsClient";
import { Button } from "@/components/ui/button";
import { QuickAddWordToDeckModal } from "@/components/decks/dialogs/QuickAddWordToDeckModal";
import { InstantLookupPopover } from "../lookup/InstantLookupPopover";
import { ReaderHeaderToolbar } from "./ReaderHeaderToolbar";
import { ReadingParagraphSection } from "./ReadingParagraphSection";
import { FloatingSelectionAction } from "./FloatingSelectionAction";
import { VocabularyPushSidebar } from "./VocabularyPushSidebar";
import { useReaderPreferences } from "../hooks/useReaderPreferences";
import { useTextSelectionLookup } from "../hooks/useTextSelectionLookup";
import { useReaderAudioPlayer } from "../hooks/useReaderAudioPlayer";

interface ArticleReaderProps {
  article: ArticleDetailDto;
  activeVocabId: string | null;
  onSelectVocab: (id: string) => void;
  onGoToPractice?: () => void;
}

interface LookupTarget {
  word: string;
  rect: DOMRect;
  contextSentence?: string;
}

interface CustomAddDraft {
  word?: string;
  example?: string;
}

export function ArticleReader({
  article,
  activeVocabId,
  onSelectVocab,
  onGoToPractice,
}: ArticleReaderProps) {
  const isClient = useIsClient();
  const [hoveredSentenceId, setHoveredSentenceId] = useState<string | null>(
    null
  );
  const [lookupTarget, setLookupTarget] = useState<LookupTarget | null>(null);
  const [customAddDraft, setCustomAddDraft] = useState<CustomAddDraft | null>(
    null
  );
  const readingContainerRef = useRef<HTMLDivElement>(null);

  const vocabularyList: VocabularyItem[] = useMemo(() => {
    if (article.vocabularies && article.vocabularies.length > 0) {
      return article.vocabularies;
    }
    const fromSentences =
      article.sentences?.flatMap((s) => s.vocabularies || []) || [];
    const map = new Map<string, (typeof fromSentences)[0]>();
    fromSentences.forEach((v) => {
      if (v?.id) map.set(v.id, v);
    });
    return Array.from(map.values()) as VocabularyItem[];
  }, [article.vocabularies, article.sentences]);

  const targetWordsSet = useMemo(
    () => new Set(vocabularyList.map((v) => v.word.toLowerCase())),
    [vocabularyList]
  );

  const {
    canDecreaseFont,
    canIncreaseFont,
    stepFontSize,
    bilingualMode,
    setBilingualMode,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
    fontSizeClass,
  } = useReaderPreferences();

  const {
    playingSentenceId,
    playingParagraphId,
    isPlayingArticle,
    playbackRate,
    cyclePlaybackRate,
    playSentenceAudio,
    playParagraphAudio,
    playArticleAudio,
  } = useReaderAudioPlayer();

  const { selectedPhrase, setSelectedPhrase, handleTextSelection } =
    useTextSelectionLookup(readingContainerRef);

  const paragraphs = useMemo(
    () => groupSentencesIntoParagraphs(article.sentences || []),
    [article.sentences]
  );

  const allSentences = useMemo(
    () => article.sentences || [],
    [article.sentences]
  );
  const hasPlayableAudio = allSentences.some((s) =>
    Boolean(s.audioUrl || s.englishText?.trim())
  );

  const handleSelectVocabWithDrawer = (id: string) => {
    onSelectVocab(id);
    setIsVocabDrawerOpen(true);
  };

  const handleLookupWord = (
    word: string,
    rect: DOMRect,
    contextSentence?: string
  ) => {
    setLookupTarget({ word, rect, contextSentence });
  };

  if (!isClient) {
    return (
      <div className="py-6 space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded-xl w-3/4" />
        <div className="h-4 bg-muted rounded w-1/2" />
        <div className="space-y-4 pt-4">
          <div className="h-24 bg-muted/60 rounded-2xl" />
          <div className="h-24 bg-muted/60 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div data-vocab-open={isVocabDrawerOpen} className="relative select-text">
      <div
        className={cn(
          "flex flex-col gap-5 sm:gap-6 transition-all duration-300 ease-in-out",
          isVocabDrawerOpen && "lg:mr-[400px] xl:mr-[420px]"
        )}
      >
        <ReaderHeaderToolbar
          article={article}
          bilingualMode={bilingualMode}
          onModeChange={setBilingualMode}
          canDecreaseFont={canDecreaseFont}
          canIncreaseFont={canIncreaseFont}
          onStepFontSize={stepFontSize}
          isPlayingArticle={isPlayingArticle}
          hasPlayableAudio={hasPlayableAudio}
          playbackRate={playbackRate}
          onTogglePlayArticle={() => playArticleAudio(allSentences)}
          onCyclePlaybackRate={cyclePlaybackRate}
          totalVocabCount={vocabularyList.length}
          isVocabDrawerOpen={isVocabDrawerOpen}
          onToggleVocabDrawer={() => setIsVocabDrawerOpen((prev) => !prev)}
        />

        {/* Khung đọc văn bản chính */}
        <div
          ref={readingContainerRef}
          onMouseUp={handleTextSelection}
          className="-mx-4 rounded-none border-y border-x-0 border-border/80 bg-card text-foreground shadow-xs px-4 py-5 sm:mx-0 sm:rounded-3xl sm:border sm:p-8 lg:p-10 transition-all duration-300"
        >
          <div className="space-y-5 sm:space-y-8">
            {paragraphs.map((para, index) => (
              <ReadingParagraphSection
                key={para.id}
                paragraph={para}
                index={index}
                bilingualMode={bilingualMode}
                fontSizeClass={fontSizeClass}
                playingSentenceId={playingSentenceId}
                playingParagraphId={playingParagraphId}
                hoveredSentenceId={hoveredSentenceId}
                vocabularyList={vocabularyList}
                activeVocabId={activeVocabId}
                onHoverSentence={setHoveredSentenceId}
                onPlaySentenceAudio={playSentenceAudio}
                onPlayParagraphAudio={playParagraphAudio}
                onSelectVocab={handleSelectVocabWithDrawer}
                onLookupWord={handleLookupWord}
              />
            ))}
          </div>
        </div>

        {/* Chuyển tiếp sang Luyện viết & Dịch ở cuối bài đọc */}
        {onGoToPractice && (
          <div className="rounded-2xl border border-border/80 bg-card/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-foreground">
                Đã đọc xong bài?
              </p>
              <p className="text-xs text-muted-foreground">
                Thực hành dịch từng câu hoặc viết lại để ghi nhớ từ vựng và cấu trúc câu lâu hơn.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => {
                onGoToPractice();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full sm:w-auto rounded-xl text-xs sm:text-sm font-semibold gap-1.5 cursor-pointer shrink-0"
            >
              <span>Luyện viết &amp; Dịch</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        )}
      </div>

      <FloatingSelectionAction
        selectedPhrase={selectedPhrase}
        onClear={() => setSelectedPhrase(null)}
        onLookupWord={handleLookupWord}
      />

      {lookupTarget && (
        <InstantLookupPopover
          key={lookupTarget.word}
          word={lookupTarget.word}
          rect={lookupTarget.rect}
          isAlreadyInList={targetWordsSet.has(lookupTarget.word.toLowerCase())}
          onSaveToDeck={(word) => {
            const example = lookupTarget.contextSentence;
            setLookupTarget(null);
            setCustomAddDraft({ word, example });
          }}
          onClose={() => setLookupTarget(null)}
        />
      )}

      <VocabularyPushSidebar
        isOpen={isVocabDrawerOpen}
        onClose={() => setIsVocabDrawerOpen(false)}
        vocabularyList={vocabularyList}
        activeVocabId={activeVocabId}
        onSelectVocab={onSelectVocab}
        onOpenAddCustomWord={() => setCustomAddDraft({})}
      />

      <QuickAddWordToDeckModal
        isOpen={customAddDraft !== null}
        onClose={() => setCustomAddDraft(null)}
        initialWord={customAddDraft?.word}
        initialExample={customAddDraft?.example}
        defaultNewDeckTitle="Từ vựng bài đọc"
      />
    </div>
  );
}
