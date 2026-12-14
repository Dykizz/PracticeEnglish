"use client";

import { ArticleDetailDto, BilingualMode } from "@/types/article";
import { LevelBadge } from "@/components/common/LevelBadge";
import { ArticleTypeBadge } from "@/components/articles/ArticleTypeBadge";
import { ReaderPlaybackRate } from "../hooks/useReaderAudioPlayer";
import { ReaderSettingsBar } from "./ReaderSettingsBar";

interface ReaderHeaderToolbarProps {
  article: ArticleDetailDto;
  bilingualMode: BilingualMode;
  onModeChange: (mode: BilingualMode) => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  onStepFontSize: (delta: -1 | 1) => void;
  isPlayingArticle: boolean;
  hasPlayableAudio: boolean;
  playbackRate: ReaderPlaybackRate;
  onTogglePlayArticle: () => void;
  onCyclePlaybackRate: () => void;
  totalVocabCount: number;
  isVocabDrawerOpen?: boolean;
  onToggleVocabDrawer?: () => void;
}

export function ReaderHeaderToolbar({
  article,
  bilingualMode,
  onModeChange,
  canDecreaseFont,
  canIncreaseFont,
  onStepFontSize,
  isPlayingArticle,
  hasPlayableAudio,
  playbackRate,
  onTogglePlayArticle,
  onCyclePlaybackRate,
  totalVocabCount,
  isVocabDrawerOpen = false,
  onToggleVocabDrawer,
}: ReaderHeaderToolbarProps) {
  const totalSentences =
    article.totalSentences || article.sentences?.length || 0;

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-gradient-to-br from-card/90 via-card/50 to-primary/5 p-4 sm:p-6 backdrop-blur-md shadow-xs space-y-3.5 sm:space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <ArticleTypeBadge type={article.type} />
            <LevelBadge level={article.level} className="rounded-lg" />
            <span className="text-xs font-semibold text-primary/90 truncate max-w-[160px] sm:max-w-none">
              · {article.topicName || "Chung"}
            </span>
          </div>

          <span className="text-[11px] sm:text-xs text-muted-foreground font-medium">
            {article.readTimeMinutes}p đọc • {totalSentences} câu
          </span>
        </div>

        <h1 className="text-lg sm:text-2xl md:text-3xl font-heading font-extrabold text-foreground tracking-tight leading-snug sm:leading-tight">
          {article.titleEn}
        </h1>
        {article.titleVi && (
          <p className="text-xs sm:text-base text-muted-foreground italic font-medium leading-relaxed">
            &ldquo;{article.titleVi}&rdquo;
          </p>
        )}

        {article.summary && (
          <p className="text-xs sm:text-sm text-muted-foreground/95 leading-relaxed pt-0.5">
            {article.summary}
          </p>
        )}

        {article.promptHtml && (
          <div
            className="text-xs sm:text-sm text-muted-foreground/90 leading-relaxed pt-0.5 prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: article.promptHtml,
            }}
          />
        )}
      </div>

      <ReaderSettingsBar
        bilingualMode={bilingualMode}
        onModeChange={onModeChange}
        canDecreaseFont={canDecreaseFont}
        canIncreaseFont={canIncreaseFont}
        onStepFontSize={onStepFontSize}
        isPlayingArticle={isPlayingArticle}
        hasPlayableAudio={hasPlayableAudio}
        playbackRate={playbackRate}
        onTogglePlayArticle={onTogglePlayArticle}
        onCyclePlaybackRate={onCyclePlaybackRate}
        totalVocabCount={totalVocabCount}
        isVocabDrawerOpen={isVocabDrawerOpen}
        onToggleVocabDrawer={onToggleVocabDrawer}
      />
    </div>
  );
}
