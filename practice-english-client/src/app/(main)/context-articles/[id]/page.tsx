"use client";

import React, { useState, useMemo, use } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { BilingualMode } from "@/types/vocabulary";
import { useContextArticleDetail } from "@/hooks/useContextArticles";
import { ContextReader } from "@/components/context-articles/reader/ContextReader";
import { InstantLookupPopover } from "@/components/context-articles/lookup/InstantLookupPopover";
import { DetailErrorState } from "@/components/common/DetailErrorState";
import { Button } from "@/components/ui/button";

interface ContextArticleDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ContextArticleDetailPage({
  params,
}: ContextArticleDetailPageProps) {
  const { id } = use(params);
  const { data: detailDto, isPending: isLoading } = useContextArticleDetail(id);

  const article = detailDto || null;

  const [bilingualMode, setBilingualMode] = useState<BilingualMode>("bilingual");
  const [activeVocabId, setActiveVocabId] = useState<string | null>(null);

  const [lookupTarget, setLookupTarget] = useState<{
    word: string;
    rect: DOMRect;
  } | null>(null);

  const targetWordsSet = useMemo(() => {
    return new Set((article?.vocabularies || []).map((v) => v.word.toLowerCase()));
  }, [article?.vocabularies]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải nội dung bài đọc song ngữ...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <DetailErrorState
        title="Không tìm thấy bài đọc ngữ cảnh"
        message={`Bài đọc có mã hoặc đường dẫn "${id}" không tồn tại hoặc chưa được xuất bản.`}
        backHref="/context-articles"
        backLabel="Quay lại danh sách bài đọc"
      />
    );
  }

  const handleLookupWord = (word: string, rect: DOMRect) => {
    setLookupTarget({ word, rect });
  };

  const handleSelectVocab = (vocabId: string) => {
    setActiveVocabId((prev) => (prev === vocabId ? null : vocabId));
  };

  return (
    <div className="pb-20">
      <main className="w-full">
        <ContextReader
          article={article}
          bilingualMode={bilingualMode}
          onModeChange={setBilingualMode}
          activeVocabId={activeVocabId}
          onSelectVocab={handleSelectVocab}
          onLookupWord={handleLookupWord}
          backButton={
            <div>
              <Button
                render={<Link href="/context-articles" />}
                variant="ghost"
                size="sm"
                className="gap-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer -ml-2"
              >
                <ArrowLeft className="size-4" />
                <span>Quay lại danh sách bài đọc</span>
              </Button>
            </div>
          }
        />
      </main>

      {lookupTarget && (
        <InstantLookupPopover
          key={lookupTarget.word}
          word={lookupTarget.word}
          rect={lookupTarget.rect}
          isAlreadyInList={targetWordsSet.has(lookupTarget.word.toLowerCase())}
          onClose={() => setLookupTarget(null)}
        />
      )}
    </div>
  );
}
