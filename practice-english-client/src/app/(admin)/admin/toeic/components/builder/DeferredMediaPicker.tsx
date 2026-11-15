"use client";

import { useRef, useState } from "react";
import { FileAudio, ImageIcon, RefreshCw, Trash2, Upload } from "lucide-react";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ToeicMediaKind } from "./toeic-builder-utils";

interface DeferredMediaPickerProps {
  kind: ToeicMediaKind;
  label: string;
  value?: string | null;
  pendingFileName?: string;
  pendingFileSize?: number;
  onSelectFile: (blobUrl: string, file: File) => void;
  onClear: () => void;
  className?: string;
}

function formatBytes(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DeferredMediaPicker({
  kind,
  label,
  value,
  pendingFileName,
  pendingFileSize,
  onSelectFile,
  onClear,
  className,
}: DeferredMediaPickerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isImage = kind === ToeicMediaKind.Image;
  const accept = isImage ? "image/*" : "audio/*";
  const isPendingBlob = Boolean(value?.startsWith("blob:"));

  const handleFile = (file?: File | null) => {
    if (!file) return;
    if (isImage && !file.type.startsWith("image/")) return;
    if (!isImage && !file.type.startsWith("audio/")) return;

    const blobUrl = URL.createObjectURL(file);
    onSelectFile(blobUrl, file);
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground block">
        {label}
      </span>

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
        className="hidden"
      />

      {value ? (
        <div className="rounded-xl border border-border/80 bg-background p-3 space-y-2.5">
          {isImage ? (
            <div className="relative rounded-lg overflow-hidden bg-muted/40 border border-border/50 max-h-48 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt={pendingFileName || label}
                className="max-h-48 w-auto object-contain"
              />
            </div>
          ) : (
            <AudioPlayer
              key={value}
              src={value}
              variant="inline"
              showSpeedControl={false}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground truncate">
                {pendingFileName || (isImage ? "Ảnh đã tải lên" : "Audio đã tải lên")}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isPendingBlob
                  ? `Chờ tải lên khi lưu${
                      pendingFileSize ? ` • ${formatBytes(pendingFileSize)}` : ""
                    }`
                  : "Đã lưu trên hệ thống"}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg border border-input bg-background hover:bg-accent text-[11px] font-medium cursor-pointer transition-colors"
              >
                <RefreshCw className="size-3" />
                <span>Đổi tệp</span>
              </button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClear}
                title="Xóa tệp"
                className="size-7 rounded-lg text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex items-center justify-center gap-2.5 rounded-xl border border-dashed px-4 py-3.5 text-xs transition-colors cursor-pointer",
            isDragging
              ? "border-primary bg-primary/5 text-primary"
              : "border-border/80 bg-background/60 hover:border-primary/50 hover:bg-muted/30 text-muted-foreground"
          )}
        >
          {isImage ? (
            <ImageIcon className="size-4 shrink-0 text-primary" />
          ) : (
            <FileAudio className="size-4 shrink-0 text-primary" />
          )}
          <span className="font-medium text-foreground">
            {isImage ? "Chọn hoặc kéo thả ảnh" : "Chọn hoặc kéo thả audio"}
          </span>
          <Upload className="size-3.5 ml-auto shrink-0 opacity-70" />
        </div>
      )}
    </div>
  );
}

