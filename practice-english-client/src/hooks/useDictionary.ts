"use client";

import { useQuery } from "@tanstack/react-query";
import { lookupEnglishWord, WordLookupResult } from "@/lib/dictionary";
import { cleanLookupWord } from "@/lib/text-cleaning";

export const DICTIONARY_QUERY_KEY = ["dictionary-lookup"] as const;

export function useWordLookup(word?: string) {
  const cleanWord = cleanLookupWord(word);

  return useQuery<WordLookupResult>({
    queryKey: [...DICTIONARY_QUERY_KEY, cleanWord],
    queryFn: () => lookupEnglishWord(cleanWord),
    enabled: Boolean(cleanWord),
    staleTime: 1000 * 60 * 60 * 24, 
    gcTime: 1000 * 60 * 60 * 24,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

