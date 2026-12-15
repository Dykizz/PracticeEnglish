"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const MAX_FEEDBACK_IMAGES = 3;
export const MAX_FEEDBACK_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export interface FeedbackAttachmentItem {
  id: string;
  file: File;
  previewUrl: string;
}

export function useFeedbackImageAttachments() {
  const [attachments, setAttachments] = useState<FeedbackAttachmentItem[]>([]);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    previewUrlsRef.current = attachments.map((item) => item.previewUrl);
  }, [attachments]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const clearAttachments = useCallback(() => {
    setAttachments((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }, []);

  const addFiles = useCallback((files: File[]) => {
    if (files.length === 0) return;

    const accepted: File[] = [];
    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
        toast.error(`"${file.name}" không đúng định dạng JPEG, PNG hoặc WebP.`);
        continue;
      }
      if (file.size <= 0 || file.size > MAX_FEEDBACK_IMAGE_BYTES) {
        toast.error(`"${file.name}" vượt quá giới hạn 5 MB.`);
        continue;
      }
      accepted.push(file);
    }

    if (accepted.length === 0) return;

    setAttachments((prev) => {
      const remaining = MAX_FEEDBACK_IMAGES - prev.length;
      if (remaining <= 0) {
        toast.error(`Chỉ được đính kèm tối đa ${MAX_FEEDBACK_IMAGES} ảnh.`);
        return prev;
      }

      const toAdd = accepted.slice(0, remaining);
      if (accepted.length > remaining) {
        toast.info(
          `Đã chọn ${remaining} ảnh đầu tiên (tối đa ${MAX_FEEDBACK_IMAGES} ảnh).`
        );
      }

      const nextItems = toAdd.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      }));

      return [...prev, ...nextItems];
    });
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const handleClipboardPaste = useCallback(
    (e: React.ClipboardEvent) => {
      const items = Array.from(e.clipboardData?.items ?? []);
      const pastedImages = items
        .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
        .map((item) => item.getAsFile())
        .filter((file): file is File => Boolean(file));

      if (pastedImages.length > 0) {
        addFiles(pastedImages);
      }
    },
    [addFiles]
  );

  return {
    attachments,
    addFiles,
    removeAttachment,
    clearAttachments,
    handleClipboardPaste,
  };
}
