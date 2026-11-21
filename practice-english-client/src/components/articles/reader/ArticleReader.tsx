"use client";

import { useState, useMemo } from "react";
import { VocabularyItem } from "@/types/vocabulary";
import { ArticleDetailDto, BilingualMode } from "@/types/article";
import { groupSentencesIntoParagraphs } from "@/lib/sentence-splitter";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/useIsClient";
import { ReaderHeaderToolbar } from "./ReaderHeaderToolbar";
import { ReadingParagraphSection } from "./ReadingParagraphSection";
import { ZenFocusPortal } from "./ZenFocusPortal";
import { FloatingSelectionAction } from "./FloatingSelectionAction";
import { VocabularyPushSidebar } from "./VocabularyPushSidebar";
import { useReaderPreferences } from "../hooks/useReaderPreferences";
import { useTextSelectionLookup } from "../hooks/useTextSelectionLookup";
import { useReaderAudioPlayer } from "../hooks/useReaderAudioPlayer";

interface ArticleReaderProps {
  article: ArticleDetailDto;
  bilingualMode: BilingualMode;
  onModeChange: (mode: BilingualMode) => void;
  activeVocabId: string | null;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (word: string, rect: DOMRect) => void;
}

export function ArticleReader({
  article,
  bilingualMode,
  onModeChange,
  activeVocabId,
  onSelectVocab,
  onLookupWord,
}: ArticleReaderProps) {
  const isClient = useIsClient();
  const [hoveredSentenceId, setHoveredSentenceId] = useState<string | null>(null);

  const vocabularyList: VocabularyItem[] = useMemo(() => {
    if (article.vocabularies && article.vocabularies.length > 0) return article.vocabularies;
    const fromSentences = article.sentences?.flatMap((s) => s.vocabularies || []) || [];
    const map = new Map<string, (typeof fromSentences)[0]>();
    fromSentences.forEach((v) => {
      if (v?.id) map.set(v.id, v);
    });
    return Array.from(map.values()) as VocabularyItem[];
  }, [article.vocabularies, article.sentences]);

  const {
    fontSize,
    setFontSize,
    fontFamily,
    setFontFamily,
    paperTheme,
    handleSelectPaperTheme,
    isZenMode,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
    handleToggleZen,
    themeStyle,
    fontSizeClass,
  } = useReaderPreferences();

  const {
    playingSentenceId,
    playingParagraphId,
    playSentenceAudio,
    playParagraphAudio,
  } = useReaderAudioPlayer();

  const {
    selectedPhrase,
    setSelectedPhrase,
    handleTextSelection,
  } = useTextSelectionLookup();

  const paragraphs = useMemo(() => {
    return groupSentencesIntoParagraphs(article.sentences || []);
  }, [article.sentences]);

  const handleSelectVocabWithDrawer = (id: string) => {
    onSelectVocab(id);
    setIsVocabDrawerOpen(true);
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

  const renderSections = () => (
    <div className="space-y-5 sm:space-y-8" onMouseUp={handleTextSelection}>
      {paragraphs.map((para, index) => (
        <ReadingParagraphSection
          key={para.id}
          paragraph={para}
          index={index}
          bilingualMode={bilingualMode}
          themeStyle={themeStyle}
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
          onLookupWord={onLookupWord}
        />
      ))}
    </div>
  );

  return (
    <div data-vocab-open={isVocabDrawerOpen} className="relative select-text">
      {/* Toàn bộ nội dung trang (Nút quay lại + Thanh công cụ + Khung đọc) */}
      <div
        className={cn(
          "flex flex-col gap-6 transition-all duration-300 ease-in-out",
          isVocabDrawerOpen && "lg:mr-[400px] xl:mr-[420px]"
        )}
      >
        <ReaderHeaderToolbar
          article={article}
          bilingualMode={bilingualMode}
          onModeChange={onModeChange}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
          fontFamily={fontFamily}
          onFontFamilyChange={setFontFamily}
          paperTheme={paperTheme}
          onPaperThemeChange={handleSelectPaperTheme}
          onToggleZen={handleToggleZen}
          isVocabDrawerOpen={isVocabDrawerOpen}
          onToggleVocabDrawer={() => setIsVocabDrawerOpen((prev) => !prev)}
        />

        {/* Khung đọc văn bản chính: tràn lề như trang sách trên mobile, đóng khung trang giấy trên sm+ */}
        <div
          style={themeStyle.fontStyle}
          className={cn(
            "-mx-4 rounded-none border-y border-x-0 px-4 py-5 sm:mx-0 sm:rounded-3xl sm:border sm:p-10 transition-all duration-300",
            themeStyle.canvasClass,
            fontFamily === "serif" ? "font-serif" : "font-sans"
          )}
        >
          {renderSections()}
        </div>
      </div>

      <FloatingSelectionAction
        selectedPhrase={selectedPhrase}
        onClear={() => setSelectedPhrase(null)}
        onLookupWord={onLookupWord}
      />

      {/* Thanh bên từ vựng mục tiêu (Toàn chiều cao, cố định bên phải) */}
      {!isZenMode && (
        <VocabularyPushSidebar
          isOpen={isVocabDrawerOpen}
          onClose={() => setIsVocabDrawerOpen(false)}
          vocabularyList={vocabularyList}
          activeVocabId={activeVocabId}
          onSelectVocab={onSelectVocab}
        />
      )}

      {isZenMode && (
        <ZenFocusPortal
          isOpen={isZenMode}
          article={article}
          themeStyle={themeStyle}
          paperTheme={paperTheme}
          fontFamily={fontFamily}
          fontSize={fontSize}
          onSelectPaperTheme={handleSelectPaperTheme}
          onSelectFontFamily={setFontFamily}
          onSelectFontSize={setFontSize}
          onCloseZen={handleToggleZen}
          onToggleVocabDrawer={() => setIsVocabDrawerOpen((prev) => !prev)}
          isVocabDrawerOpen={isVocabDrawerOpen}
          sidebar={
            <VocabularyPushSidebar
              isOpen={isVocabDrawerOpen}
              onClose={() => setIsVocabDrawerOpen(false)}
              vocabularyList={vocabularyList}
              activeVocabId={activeVocabId}
              onSelectVocab={onSelectVocab}
              className="z-[110]"
              backdropClassName="z-[105]"
            />
          }
        >
          {renderSections()}
        </ZenFocusPortal>
      )}
    </div>
  );
}
