"use client";

import { Badge } from "@/components/ui/badge";
import {
  ArticleDetailDto,
  BilingualMode,
  ReadingPaperTheme,
  ReadingFontFamily,
} from "@/types/article";
import { LevelBadge } from "@/components/common/LevelBadge";
import { ArticleTypeBadge } from "@/components/articles/ArticleTypeBadge";
import { ReaderSettingsBar } from "./ReaderSettingsBar";

interface ReaderHeaderToolbarProps {
  article: ArticleDetailDto;
  bilingualMode: BilingualMode;
  onModeChange: (mode: BilingualMode) => void;
  fontSize: "sm" | "base" | "lg";
  onFontSizeChange: (size: "sm" | "base" | "lg") => void;
  fontFamily: ReadingFontFamily;
  onFontFamilyChange: (family: ReadingFontFamily) => void;
  paperTheme: ReadingPaperTheme;
  onPaperThemeChange: (theme: ReadingPaperTheme) => void;
  onToggleZen: () => void;
  isVocabDrawerOpen?: boolean;
  onToggleVocabDrawer?: () => void;
}

export function ReaderHeaderToolbar({
  article,
  bilingualMode,
  onModeChange,
  fontSize,
  onFontSizeChange,
  fontFamily,
  onFontFamilyChange,
  paperTheme,
  onPaperThemeChange,
  onToggleZen,
  isVocabDrawerOpen = false,
  onToggleVocabDrawer,
}: ReaderHeaderToolbarProps) {
  const totalSentences =
    article.totalSentences ||
    article.sentences?.length ||
    0;
  const totalParagraphs =
    new Set(article.sentences?.map((s) => s.paragraphIndex)).size || 1;
  const totalVocabCount =
    article.totalVocabularies ||
    article.vocabularies?.length ||
    article.sentences?.flatMap((s) => s.vocabularies || []).length ||
    0;

  return (
    <div className="rounded-3xl border border-border/80 bg-gradient-to-br from-card/90 via-card/50 to-primary/5 p-6 sm:p-7 backdrop-blur-md shadow-xs space-y-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <ArticleTypeBadge type={article.type} />

            <Badge
              variant="outline"
              className="text-xs font-semibold border-primary/25 bg-primary/10 text-primary px-2.5 py-0.5 rounded-lg"
            >
              {article.topicName || "Chung"}
            </Badge>

            <LevelBadge level={article.level} className="rounded-lg" />
          </div>

          <span className="text-xs text-muted-foreground font-medium">
            {article.readTimeMinutes} phút đọc • {totalParagraphs} đoạn • {totalSentences} câu
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground tracking-tight leading-tight">
          {article.titleEn}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground italic font-medium leading-relaxed">
          &ldquo;{article.titleVi}&rdquo;
        </p>

        {(article.promptHtml || article.summary) && (
          <div
            className="text-xs sm:text-sm text-muted-foreground/90 leading-relaxed pt-0.5 prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: article.promptHtml || article.summary || "",
            }}
          />
        )}
      </div>

      <ReaderSettingsBar
        bilingualMode={bilingualMode}
        onModeChange={onModeChange}
        fontSize={fontSize}
        onFontSizeChange={onFontSizeChange}
        fontFamily={fontFamily}
        onFontFamilyChange={onFontFamilyChange}
        paperTheme={paperTheme}
        onPaperThemeChange={onPaperThemeChange}
        onToggleZen={onToggleZen}
        totalVocabCount={totalVocabCount}
        isVocabDrawerOpen={isVocabDrawerOpen}
        onToggleVocabDrawer={onToggleVocabDrawer}
      />

      <div className="flex items-center justify-between text-[11px] text-muted-foreground/80 pt-0.5">
        <span>Mẹo: Nhấp vào từ hoặc bôi đen cụm từ để tra nghĩa tức thì</span>
      </div>
    </div>
  );
}
