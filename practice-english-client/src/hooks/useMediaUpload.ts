"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { mediaService, UploadProgressPhase } from "@/services/media-service";
import { MediaUploadResult } from "@/types/media";

export enum MediaUploadStatus {
  Idle = "idle",
  Signing = "signing",
  Uploading = "uploading",
  Processing = "processing",
  Success = "success",
  Error = "error",
}

export type UploadStatus = MediaUploadStatus;

export interface UseMediaUploadOptions {
  folder?: string;
  maxSizeBytes?: number;
  allowedTypes?: string[];
}

export function useMediaUpload(options?: UseMediaUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<MediaUploadStatus>(MediaUploadStatus.Idle);
  const [statusText, setStatusText] = useState("");
  const processingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearProcessingTimer = () => {
    if (processingIntervalRef.current) {
      clearInterval(processingIntervalRef.current);
      processingIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearProcessingTimer();
    };
  }, []);

  const uploadFile = async (
    file: File,
    overrideFolder?: string
  ): Promise<MediaUploadResult> => {
    if (options?.maxSizeBytes && file.size > options.maxSizeBytes) {
      const maxMb = (options.maxSizeBytes / (1024 * 1024)).toFixed(1);
      const errorMsg = `Dung lượng tệp vượt quá giới hạn cho phép (${maxMb}MB).`;
      toast.error(errorMsg);
      throw new Error(errorMsg);
    }

    if (options?.allowedTypes && options.allowedTypes.length > 0) {
      const isAllowed = options.allowedTypes.some(
        (type) => file.type === type || file.name.toLowerCase().endsWith(type.toLowerCase())
      );
      if (!isAllowed) {
        const errorMsg = `Định dạng tệp không được hỗ trợ.`;
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }
    }

    let resourceType: "image" | "video" | "raw" = "image";
    if (file.type.startsWith("video/")) {
      resourceType = "video";
    } else if (file.type.startsWith("audio/")) {
      resourceType = "video"; 
    }

    const itemLabel = resourceType === "image" ? "ảnh" : "tệp";
    const folder = overrideFolder || options?.folder || "general";

    clearProcessingTimer();
    setIsUploading(true);
    setStatus(MediaUploadStatus.Uploading);
    setProgress(15);
    setStatusText("Đang tải lên (15%)...");

    try {
      const result = await mediaService.uploadMedia(
        file,
        folder,
        (currentProgress: number, phase: UploadProgressPhase) => {
          if (phase === "uploading") {
            const mapped = Math.min(85, Math.round(15 + (currentProgress / 100) * 70));
            setProgress((prev) => Math.max(prev, mapped));
            setStatusText(`Đang tải lên (${mapped}%)...`);
          } else if (phase === "processing") {
            setStatus(MediaUploadStatus.Processing);
            setStatusText(`Đang xử lý ${itemLabel}...`);
          }
        }
      );

      clearProcessingTimer();
      setStatus(MediaUploadStatus.Success);
      setProgress(100);
      setStatusText("Hoàn tất!");

      await new Promise((resolve) => setTimeout(resolve, 350));

      return result;
    } catch (error) {
      clearProcessingTimer();
      setStatus(MediaUploadStatus.Error);
      setProgress(0);
      const msg = error instanceof Error ? error.message : "Tải tệp lên thất bại.";
      toast.error(msg);
      throw error;
    } finally {
      clearProcessingTimer();
      setIsUploading(false);
      setStatus(MediaUploadStatus.Idle);
      setProgress(0);
      setStatusText("");
    }
  };

  return {
    uploadFile,
    isUploading,
    progress,
    status,
    statusText,
  };
}
