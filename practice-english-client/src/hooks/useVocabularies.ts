"use client";

import { useQuery } from "@tanstack/react-query";
import { vocabularyService } from "@/services/vocabulary-service";
import { VocabularyParams } from "@/types/context-article";

export const VOCABULARIES_KEY = ["vocabularies"] as const;

export function useVocabularies(params?: VocabularyParams) {
  return useQuery({
    queryKey: [...VOCABULARIES_KEY, params],
    queryFn: () => vocabularyService.getVocabularies(params),
    staleTime: 60 * 1000,
  });
}

export function useVocabularySuggestions(keyword: string, limit = 10) {
  return useQuery({
    queryKey: [...VOCABULARIES_KEY, "suggestions", keyword, limit],
    queryFn: () => vocabularyService.getSuggestions(keyword, limit),
    enabled: keyword.trim().length >= 2,
    staleTime: 60 * 1000,
  });
}
