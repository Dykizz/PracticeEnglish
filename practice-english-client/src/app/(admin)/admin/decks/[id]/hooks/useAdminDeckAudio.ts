"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DeckDetailDto, DeckWordDto } from "@/types/deck";
import { VocabularyDto, UpdateVocabularyPayload } from "@/types/vocabulary";
import { vocabularyService } from "@/services/vocabulary-service";
import { mediaService } from "@/services/media-service";
import {
  synthesizeSingleAudio,
  uploadBlobAudioToR2,
} from "@/lib/audio-batch-synthesizer";
import { ttsService } from "@/services/tts-service";
import { deckService } from "@/services/deck-service";
import { useAudioJob } from "@/hooks/useAudioJob";
import { AudioJobTargetType } from "@/types/audio-job";
import { adminDeckKeys } from "../../hooks/useAdminDecks";

function toUpdatePayload(w: VocabularyDto, audioUrl: string): UpdateVocabularyPayload {
  return {
    word: w.word, phonetic: w.phonetic ?? null, partOfSpeech: w.partOfSpeech, cefrLevel: w.cefrLevel,
    vietnameseMeaning: w.vietnameseMeaning, englishDefinition: w.englishDefinition ?? null,
    example: w.example ?? null, exampleVi: w.exampleVi ?? null, collocations: w.collocations || [],
    mnemonic: w.mnemonic ?? null, exampleAudioUrl: audioUrl, audioUrl,
  };
}

export function useAdminDeckAudio(deckId: string, words: DeckWordDto[]) {
  const queryClient = useQueryClient();
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const [generatingVocabIds, setGeneratingVocabIds] = useState<Record<string, boolean>>({});
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const {
    job: audioJob,
    isRunning: isGeneratingBulkAudio,
    cancelJob: handleCancelBulkAudio,
    isCancelling,
    refresh: refreshAudioJob,
  } = useAudioJob(AudioJobTargetType.Deck, deckId, {
    onProgress: () => {
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.detail(deckId) });
    },
    onCompleted: () => {
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.detail(deckId) });
    },
    onCancelled: () => {
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.detail(deckId) });
    },
  });

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
    };
  }, []);

  const totalExampleSentences = useMemo(
    () => words.filter((w) => Boolean((w.example || "").trim())).length,
    [words]
  );

  const audioCount = useMemo(
    () => words.filter((w) => Boolean(w.exampleAudioUrl || w.audioUrl)).length,
    [words]
  );

  const updateDeckWordAudioCache = useCallback(
    (vocabId: string, secureUrl: string) => {
      queryClient.setQueryData<DeckDetailDto>(
        adminDeckKeys.detail(deckId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            words: old.words.map((w) =>
              w.id === vocabId
                ? { ...w, exampleAudioUrl: secureUrl, audioUrl: secureUrl }
                : w
            ),
          };
        }
      );
    },
    [deckId, queryClient]
  );

  const handlePlayExampleAudio = useCallback(
    async (word: VocabularyDto) => {
      if (!word.example?.trim()) {
        toast.info("Từ này chưa có câu ví dụ tiếng Anh.");
        return;
      }

      if (playingWordId === word.id) {
        activeAudioRef.current?.pause();
        activeAudioRef.current = null;
        setPlayingWordId(null);
        return;
      }

      activeAudioRef.current?.pause();
      activeAudioRef.current = null;

      try {
        setPlayingWordId(word.id);
        const audioUrl =
          word.exampleAudioUrl ||
          word.audioUrl ||
          (await ttsService.synthesizeToUrl({ text: word.example.trim() }));

        const audio = new Audio(audioUrl);
        activeAudioRef.current = audio;
        audio.onended = () => {
          setPlayingWordId(null);
          activeAudioRef.current = null;
        };
        audio.onerror = () => {
          setPlayingWordId(null);
          activeAudioRef.current = null;
          toast.error("Không thể phát audio câu ví dụ.");
        };
        await audio.play();
      } catch (err) {
        console.error("Lỗi phát audio câu ví dụ:", err);
        setPlayingWordId(null);
        activeAudioRef.current = null;
        toast.error("Lỗi phát âm thanh câu ví dụ.");
      }
    },
    [playingWordId]
  );

  const handleGenerateSingleAudio = useCallback(async (vocabId: string) => {
    const currentDeck = queryClient.getQueryData<DeckDetailDto>(
      adminDeckKeys.detail(deckId)
    );
    const target = currentDeck?.words.find((w) => w.id === vocabId) ?? words.find((w) => w.id === vocabId);
    const exampleText = (target?.example || "").trim();
    if (!target || !exampleText) {
      toast.error("Từ vựng này chưa có nội dung câu ví dụ tiếng Anh.");
      return;
    }

    const oldAudioUrl = target.exampleAudioUrl || target.audioUrl;

    try {
      setGeneratingVocabIds((prev) => ({ ...prev, [vocabId]: true }));
      // 1. Gọi endpoint TTS (/api/tts/synthesize)
      const blobUrl = await synthesizeSingleAudio(exampleText);
      // 2. Upload file audio lên Cloudflare R2
      const cleanWord = target.word.trim().replace(/\s+/g, "-");
      const secureUrl = await uploadBlobAudioToR2(
        blobUrl,
        `${cleanWord}-${target.id}`,
        "vocabularies/audio"
      );
      // 3. Cập nhật URL vĩnh viễn vào Database & xóa audio cũ nếu có
      await vocabularyService.updateVocabulary(target.id, toUpdatePayload(target, secureUrl));
      updateDeckWordAudioCache(target.id, secureUrl);
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.detail(deckId) });
      if (oldAudioUrl && oldAudioUrl.startsWith("http") && oldAudioUrl !== secureUrl) {
        mediaService.deleteMedia(oldAudioUrl).catch(() => {});
      }
      toast.success(`Đã sinh audio AI cho câu ví dụ của từ "${target.word}"!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sinh audio thất bại, vui lòng thử lại.";
      toast.error(msg);
    } finally {
      setGeneratingVocabIds((prev) => {
        const next = { ...prev };
        delete next[vocabId];
        return next;
      });
    }
  }, [deckId, words, queryClient, updateDeckWordAudioCache]);

  const handleBulkGenerateAudio = useCallback(async () => {
    try {
      const res = await deckService.startAudioGenerationJob(deckId);
      toast.success(
        `Đã đưa ${res.total} câu ví dụ vào hàng đợi sinh audio ngầm! Bạn có thể thoải mái rời trang.`
      );
      refreshAudioJob();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể khởi tạo tiến trình sinh audio.";
      toast.error(msg);
    }
  }, [deckId, refreshAudioJob]);

  return {
    playingWordId,
    generatingVocabIds,
    isGeneratingBulkAudio,
    audioJob,
    handleCancelBulkAudio,
    isCancelling,
    totalExampleSentences,
    audioCount,
    handlePlayExampleAudio,
    handleGenerateSingleAudio,
    handleBulkGenerateAudio,
  };
}
