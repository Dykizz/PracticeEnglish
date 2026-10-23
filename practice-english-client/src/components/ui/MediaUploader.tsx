"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMediaUpload } from "@/hooks/useMediaUpload";
import { mediaService } from "@/services/media-service";
import { toast } from "sonner";

interface MediaUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  onFileSelect?: (file: File) => void;
  folder?: string;
  accept?: string;
  className?: string;
}

export function MediaUploader({
  value,
  onChange,
  onFileSelect,
  folder = "picture-practice",
  accept = "image/*",
  className,
}: MediaUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { uploadFile, isUploading, progress, statusText } = useMediaUpload({
    folder,
    maxSizeBytes: 10 * 1024 * 1024, // 10MB
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    onFileSelect?.(file);

    try {
      const res = await uploadFile(file);
      onChange(res.secureUrl);
    } catch {
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async () => {
    if (!value) return;

    try {
      setIsDeleting(true);
      await mediaService.deleteMedia(value);
      toast.success("Đã xóa tệp khỏi hệ thống lưu trữ.");
      onChange("");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Không thể xóa tệp trên máy chủ lưu trữ.";
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={className}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={accept}
        className="hidden"
      />

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading || isDeleting}
          onClick={() => fileInputRef.current?.click()}
          className="relative overflow-hidden rounded-xl h-10 min-w-[145px] justify-center px-3.5 gap-2 text-xs font-semibold cursor-pointer shrink-0 transition-all select-none"
        >
          {isUploading && (
            <div
              className="absolute inset-y-0 left-0 bg-primary/10 transition-[width] duration-300 ease-out pointer-events-none"
              style={{ width: `${progress}%` }}
            />
          )}

          {isUploading ? (
            <span className="relative z-10 flex items-center gap-2">
              <Loader2 className="size-4 animate-spin text-primary shrink-0" />
              <span>{statusText || `Đang tải (${progress}%)...`}</span>
            </span>
          ) : (
            <span className="relative z-10 flex items-center gap-2">
              <Upload className="size-4 text-primary shrink-0" />
              <span>Tải tệp lên</span>
            </span>
          )}
        </Button>

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isUploading || isDeleting}
            onClick={handleDelete}
            className="rounded-xl h-10 px-2.5 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
            title="Xóa tệp"
          >
            {isDeleting ? (
              <>
                <Loader2 className="size-3.5 mr-1 animate-spin text-destructive" />
                <span>Đang xóa...</span>
              </>
            ) : (
              <>
                <X className="size-3.5 mr-1" />
                <span>Gỡ</span>
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
