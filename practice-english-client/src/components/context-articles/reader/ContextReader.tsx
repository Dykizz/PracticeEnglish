"use client";

import { useState, useMemo } from "react";
import {
  ContextArticle,
  BilingualMode,
} from "@/types/vocabulary";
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

interface ContextReaderProps {
  article: ContextArticle;
  bilingualMode: BilingualMode;
  onModeChange: (mode: BilingualMode) => void;
  activeVocabId: string | null;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (word: string, rect: DOMRect) => void;
  backButton?: React.ReactNode;
}

export function ContextReader({
  article,
  bilingualMode,
  onModeChange,
  activeVocabId,
  onSelectVocab,
  onLookupWord,
  backButton,
}: ContextReaderProps) {
  const isClient = useIsClient();
  const vocabularies = article.vocabularies || [];

  const {
    fontSize, setFontSize, fontFamily, setFontFamily,
    paperTheme, handleSelectPaperTheme, isZenMode, handleToggleZen,
    isVocabDrawerOpen, setIsVocabDrawerOpen, themeStyle, fontSizeClass,
  } = useReaderPreferences();

  const { selectedPhrase, setSelectedPhrase, handleTextSelection } =
    useTextSelectionLookup();

  const {
    playingSentenceId, playingParagraphId, playSentenceAudio, playParagraphAudio,
  } = useReaderAudioPlayer();

  const [hoveredSentenceId, setHoveredSentenceId] = useState<string | null>(null);

  const handleSelectVocabWithDrawer = (id: string) => {
    onSelectVocab(id);
    setIsVocabDrawerOpen(true);
  };

  const sentences = article.sentences;
  const paragraphs = useMemo(
    () => (sentences ? groupSentencesIntoParagraphs(sentences) : []),
    [sentences]
  );

  const renderParagraphs = () => (
    <div className="space-y-8" onMouseUp={handleTextSelection}>
      {paragraphs.map((para, pIndex) => (
        <ReadingParagraphSection
          key={para.id}
          paragraph={para}
          index={pIndex}
          bilingualMode={bilingualMode}
          themeStyle={themeStyle}
          fontSizeClass={fontSizeClass}
          playingSentenceId={playingSentenceId}
          playingParagraphId={playingParagraphId}
          hoveredSentenceId={hoveredSentenceId}
          vocabularyList={vocabularies}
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
    <div data-vocab-open={isVocabDrawerOpen} className="relative">
      {/* Toàn bộ nội dung trang (Nút quay lại + Thanh công cụ + Khung đọc) */}
      <div
        className={cn(
          "flex flex-col gap-6 transition-all duration-300 ease-in-out",
          isVocabDrawerOpen && "lg:mr-[400px] xl:mr-[420px]"
        )}
      >
        {backButton}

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
          onToggleVocabDrawer={() => setIsVocabDrawerOpen(!isVocabDrawerOpen)}
        />

        {/* Khung đọc văn bản chính */}
        <div
          style={themeStyle.fontStyle}
          className={cn(
            "rounded-3xl border p-6 sm:p-10 transition-all duration-300",
            themeStyle.canvasClass
          )}
        >
          {renderParagraphs()}
        </div>
      </div>

      {/* Thanh bên từ vựng mục tiêu (Toàn chiều cao, cố định bên phải) */}
      {isClient && !isZenMode && (
        <VocabularyPushSidebar
          isOpen={isVocabDrawerOpen}
          onClose={() => setIsVocabDrawerOpen(false)}
          vocabularyList={vocabularies}
          activeVocabId={activeVocabId}
          onSelectVocab={onSelectVocab}
        />
      )}

      {isClient && isZenMode && (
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
          onToggleVocabDrawer={() => setIsVocabDrawerOpen(!isVocabDrawerOpen)}
          isVocabDrawerOpen={isVocabDrawerOpen}
          sidebar={
            <VocabularyPushSidebar
              isOpen={isVocabDrawerOpen}
              onClose={() => setIsVocabDrawerOpen(false)}
              vocabularyList={vocabularies}
              activeVocabId={activeVocabId}
              onSelectVocab={onSelectVocab}
              className="z-[110]"
            />
          }
        >
          {renderParagraphs()}
        </ZenFocusPortal>
      )}

      {isClient && (
        <FloatingSelectionAction
          selectedPhrase={selectedPhrase}
          onClear={() => setSelectedPhrase(null)}
          onLookupWord={onLookupWord}
        />
      )}
    </div>
  );
}
