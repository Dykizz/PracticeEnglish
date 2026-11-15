"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { mediaService } from "@/services/media-service";
import { ToeicPartNumber, UpsertToeicGroupDto } from "@/types/toeic-dto";
import {
  buildToeicMediaFolder,
  ToeicMediaKind,
} from "../components/builder/toeic-builder-utils";

interface UseToeicPendingMediaProps {
  groups: UpsertToeicGroupDto[];
  setGroups: React.Dispatch<React.SetStateAction<UpsertToeicGroupDto[]>>;
}

/**
 * Quản lý các file media tạm (`blob:`) trong TOEIC Builder trước khi nén & đẩy lên R2.
 */
export function useToeicPendingMedia({
  groups,
  setGroups,
}: UseToeicPendingMediaProps) {
  const [pendingFiles, setPendingFiles] = useState<Record<string, File>>({});
  const [hasUnsavedUploadedMedia, setHasUnsavedUploadedMedia] = useState(false);

  const pendingFilesRef = useRef<Record<string, File>>(pendingFiles);
  useEffect(() => {
    pendingFilesRef.current = pendingFiles;
  }, [pendingFiles]);

  useEffect(() => {
    return () => {
      Object.keys(pendingFilesRef.current).forEach((blobUrl) => {
        if (blobUrl.startsWith("blob:")) {
          URL.revokeObjectURL(blobUrl);
        }
      });
    };
  }, []);

  const handleRegisterPendingFile = useCallback(
    (blobUrl: string, file: File, previousUrl?: string | null) => {
      setPendingFiles((prev) => {
        const next = { ...prev, [blobUrl]: file };
        if (
          previousUrl &&
          previousUrl.startsWith("blob:") &&
          previousUrl in next
        ) {
          URL.revokeObjectURL(previousUrl);
          delete next[previousUrl];
        }
        return next;
      });
    },
    []
  );

  const handleRemovePendingFile = useCallback((url?: string | null) => {
    if (!url || !url.startsWith("blob:")) return;
    setPendingFiles((prev) => {
      if (!(url in prev)) return prev;
      URL.revokeObjectURL(url);
      const next = { ...prev };
      delete next[url];
      return next;
    });
  }, []);

  const handleBulkMediaUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const fileList = Array.from(e.target.files ?? []);
      e.target.value = "";
      if (fileList.length === 0) return;

      const addedPending: Record<string, File> = {};
      const revokedUrls: string[] = [];
      const updates = new Map<string, Partial<UpsertToeicGroupDto>>();
      let matchedCount = 0;
      const unmatchedNames: string[] = [];

      for (const file of fileList) {
        const isImage = file.type.startsWith("image/");
        const isAudio = file.type.startsWith("audio/");
        if (!isImage && !isAudio) continue;

        const targetGroup = findMatchingGroupByFileName(groups, file.name);
        if (!targetGroup) {
          unmatchedNames.push(file.name);
          continue;
        }

        const prevPatch = updates.get(targetGroup.groupCode) ?? {};
        const oldUrl = isAudio
          ? (prevPatch.audioUrl ?? targetGroup.audioUrl)
          : (prevPatch.imageUrl ?? targetGroup.imageUrl);
        if (oldUrl && oldUrl.startsWith("blob:")) {
          if (addedPending[oldUrl]) {
            URL.revokeObjectURL(oldUrl);
            delete addedPending[oldUrl];
          } else {
            revokedUrls.push(oldUrl);
          }
        }

        const blobUrl = URL.createObjectURL(file);
        addedPending[blobUrl] = file;
        updates.set(
          targetGroup.groupCode,
          isAudio
            ? { ...prevPatch, audioUrl: blobUrl }
            : { ...prevPatch, imageUrl: blobUrl }
        );
        matchedCount++;
      }

      if (matchedCount > 0) {
        setPendingFiles((prev) => {
          const next = { ...prev, ...addedPending };
          for (const url of revokedUrls) {
            if (url in next) {
              URL.revokeObjectURL(url);
              delete next[url];
            }
          }
          return next;
        });
        setGroups((prev) =>
          prev.map((g) => {
            const patch = updates.get(g.groupCode);
            return patch ? { ...g, ...patch } : g;
          })
        );
      }

      if (matchedCount > 0 && unmatchedNames.length === 0) {
        toast.success(
          `Đã tự động gắn ${matchedCount} tệp media vào các nhóm câu hỏi.`
        );
      } else if (matchedCount > 0) {
        toast.warning(
          `Đã gắn ${matchedCount} tệp. Không khớp được ${unmatchedNames.length} tệp: ${unmatchedNames.slice(0, 3).join(", ")}${unmatchedNames.length > 3 ? "..." : ""}`
        );
      } else {
        toast.error(
          'Không khớp được tệp nào. Đặt tên tệp theo đúng dạng "1.jpg", "7.mp3" hoặc "32-34.mp3", "62-64.jpg".'
        );
      }
    },
    [groups, setGroups]
  );

  const uploadAndResolveGroups = useCallback(
    async ({
      slug,
      onStatus,
    }: {
      slug: string;
      onStatus: (status: string) => void;
    }): Promise<UpsertToeicGroupDto[]> => {
      const { resolvedGroups, uploadedBlobs } = await uploadPendingGroupMedia({
        groups,
        pendingFiles,
        slug,
        onStatus,
      });

      if (uploadedBlobs.length > 0) {
        setHasUnsavedUploadedMedia(true);
        setGroups(resolvedGroups);
        uploadedBlobs.forEach((b) => URL.revokeObjectURL(b));
        setPendingFiles((prev) => {
          const next = { ...prev };
          uploadedBlobs.forEach((b) => {
            delete next[b];
          });
          return next;
        });
      }

      return resolvedGroups;
    },
    [groups, pendingFiles, setGroups]
  );

  const markUploadedMediaSaved = useCallback(() => {
    setHasUnsavedUploadedMedia(false);
  }, []);

  return {
    pendingFiles,
    hasUnsavedUploadedMedia,
    markUploadedMediaSaved,
    handleBulkMediaUpload,
    handleRegisterPendingFile,
    handleRemovePendingFile,
    uploadAndResolveGroups,
  };
}

function findMatchingGroupByFileName(
  groups: UpsertToeicGroupDto[],
  fileName: string
): UpsertToeicGroupDto | undefined {
  const baseName = fileName.replace(/\.[^/.]+$/, "").trim();

  const singleMatch = baseName.match(/^(\d+)$/);
  if (singleMatch) {
    const qNum = Number(singleMatch[1]);
    return groups.find(
      (g) =>
        g.questions.length === 1 && g.questions[0]?.questionNumber === qNum
    );
  }

  const rangeMatch = baseName.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    const startQ = Number(rangeMatch[1]);
    const endQ = Number(rangeMatch[2]);
    if (startQ < endQ) {
      return groups.find(
        (g) =>
          g.questions[0]?.questionNumber === startQ &&
          g.questions[g.questions.length - 1]?.questionNumber === endQ
      );
    }
  }

  return undefined;
}

async function uploadPendingGroupMedia({
  groups,
  pendingFiles,
  slug,
  onStatus,
}: {
  groups: UpsertToeicGroupDto[];
  pendingFiles: Record<string, File>;
  slug: string;
  onStatus: (status: string) => void;
}): Promise<{ resolvedGroups: UpsertToeicGroupDto[]; uploadedBlobs: string[] }> {
  const blobPartMap = new Map<string, ToeicPartNumber>();
  const collectIfPending = (
    url: string | null | undefined,
    partNumber: ToeicPartNumber
  ) => {
    if (url && url.startsWith("blob:") && pendingFiles[url]) {
      blobPartMap.set(url, partNumber);
    }
  };

  groups.forEach((g) => {
    collectIfPending(g.audioUrl, g.partNumber);
    collectIfPending(g.imageUrl, g.partNumber);
    g.passages?.forEach((p) => collectIfPending(p.imageUrl, g.partNumber));
  });

  const uploadedUrlMap: Record<string, string> = {};
  const uploadedBlobs = Array.from(blobPartMap.keys());

  if (uploadedBlobs.length > 0) {
    const MAX_CONCURRENT_UPLOADS = 4;
    let nextIndex = 0;
    let completedCount = 0;

    onStatus(`Đang tải lên media (0/${uploadedBlobs.length})...`);

    const runWorker = async () => {
      while (nextIndex < uploadedBlobs.length) {
        const currentIndex = nextIndex++;
        const blobUrl = uploadedBlobs[currentIndex];
        const file = pendingFiles[blobUrl];
        const partNumber = blobPartMap.get(blobUrl) ?? ToeicPartNumber.Part1;
        const isImage = file.type.startsWith("image/");

        const folder = buildToeicMediaFolder(
          slug,
          partNumber,
          isImage ? ToeicMediaKind.Image : ToeicMediaKind.Audio
        );
        const result = await mediaService.uploadMedia(file, folder);
        uploadedUrlMap[blobUrl] = result.secureUrl || result.url;

        completedCount++;
        onStatus(
          `Đang tải lên media (${completedCount}/${uploadedBlobs.length})...`
        );
      }
    };

    const workerCount = Math.min(MAX_CONCURRENT_UPLOADS, uploadedBlobs.length);
    await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  }

  const resolveUrl = (url?: string | null): string | null => {
    if (!url) return null;
    return uploadedUrlMap[url] ?? (url.trim() || null);
  };

  const resolvedGroups: UpsertToeicGroupDto[] = groups.map((g) => ({
    ...g,
    audioUrl: resolveUrl(g.audioUrl),
    imageUrl: resolveUrl(g.imageUrl),
    passages: g.passages?.map((p) => ({
      ...p,
      imageUrl: resolveUrl(p.imageUrl),
    })),
  }));

  return { resolvedGroups, uploadedBlobs };
}
