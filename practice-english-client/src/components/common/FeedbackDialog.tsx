"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MAX_FEEDBACK_IMAGES,
  useFeedbackImageAttachments,
} from "@/components/common/useFeedbackImageAttachments";
import { feedbackService } from "@/services/feedback-service";
import { useAuthStore } from "@/store/use-auth-store";
import { useFeedbackModalStore } from "@/store/use-feedback-modal-store";
import { FEEDBACK_CATEGORY_LABELS, FeedbackCategory } from "@/types/feedback";

const MAX_CONTENT_LENGTH = 2500;

export function FeedbackDialog() {
  const {
    isOpen,
    sessionKey,
    defaultCategory,
    contextLabel,
    closeFeedbackModal,
  } = useFeedbackModalStore();

  const pasteHandlerRef = useRef<((e: React.ClipboardEvent) => void) | null>(
    null
  );

  const registerPasteHandler = useCallback(
    (handler: ((e: React.ClipboardEvent) => void) | null) => {
      pasteHandlerRef.current = handler;
    },
    []
  );

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeFeedbackModal();
      }}
    >
      <DialogContent
        onPaste={(e) => pasteHandlerRef.current?.(e)}
        className="sm:max-w-lg rounded-2xl p-5 gap-3.5 border-border/80"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-bold tracking-tight">
            {contextLabel ? "Báo lỗi nội dung" : "Góp ý & Báo lỗi"}
          </DialogTitle>
        </DialogHeader>

        <FeedbackSubmitForm
          key={sessionKey}
          defaultCategory={defaultCategory}
          initialContextLabel={contextLabel}
          onClose={closeFeedbackModal}
          registerPasteHandler={registerPasteHandler}
        />
      </DialogContent>
    </Dialog>
  );
}

function FeedbackSubmitForm({
  defaultCategory,
  initialContextLabel,
  onClose,
  registerPasteHandler,
}: {
  defaultCategory: FeedbackCategory;
  initialContextLabel: string | null;
  onClose: () => void;
  registerPasteHandler: (
    handler: ((e: React.ClipboardEvent) => void) | null
  ) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoggedIn = isAuthenticated && Boolean(user);

  const [category, setCategory] = useState<FeedbackCategory>(defaultCategory);
  const [contextLabel, setContextLabel] = useState<string | null>(
    initialContextLabel
  );
  const [content, setContent] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [website, setWebsite] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    attachments,
    addFiles,
    removeAttachment,
    clearAttachments,
    handleClipboardPaste,
  } = useFeedbackImageAttachments();

  useEffect(() => {
    registerPasteHandler(handleClipboardPaste);
    return () => registerPasteHandler(null);
  }, [handleClipboardPaste, registerPasteHandler]);

  const submitMutation = useMutation({
    mutationFn: () => {
      const trimmed = content.trim();
      const fullContent = contextLabel
        ? `[Ngữ cảnh: ${contextLabel}]\n${trimmed}`
        : trimmed;

      return feedbackService.submitFeedback({
        category,
        content: fullContent,
        contactEmail: isLoggedIn ? undefined : contactEmail,
        pageUrl: pathname,
        website,
        attachments: attachments.map((a) => a.file),
      });
    },
    onSuccess: () => {
      setContent("");
      setContactEmail("");
      setWebsite("");
      clearAttachments();
      onClose();

      if (isLoggedIn) {
        queryClient.invalidateQueries({ queryKey: ["feedbacks", "mine"] });
        toast.success("Cảm ơn bạn đã gửi góp ý!", {
          action: {
            label: "Xem lịch sử",
            onClick: () => router.push("/feedbacks"),
          },
        });
      } else {
        toast.success("Cảm ơn bạn đã gửi góp ý!");
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể gửi góp ý. Vui lòng thử lại.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      toast.error("Vui lòng nhập nội dung góp ý ít nhất 5 ký tự.");
      return;
    }
    submitMutation.mutate();
  };

  const trimmedLength = content.trim().length;

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {!isLoggedIn && (
        <div className="space-y-1.5">
          <label
            htmlFor="feedback-contact-email"
            className="text-xs font-semibold text-foreground"
          >
            Email liên hệ (không bắt buộc)
          </label>
          <Input
            id="feedback-contact-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Để lại email nếu bạn muốn nhận phản hồi..."
            maxLength={254}
            className="h-9 rounded-xl text-sm"
          />
        </div>
      )}

      {contextLabel && (
        <div className="flex items-start justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-xs">
          <div className="min-w-0">
            <span className="text-muted-foreground">Đang báo cáo: </span>
            <span className="font-semibold text-foreground break-words">
              {contextLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setContextLabel(null)}
            aria-label="Gỡ ngữ cảnh câu đang báo cáo"
            className="text-muted-foreground hover:text-foreground shrink-0 cursor-pointer p-0.5"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Honeypot chống bot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">
          Phân loại
        </label>
        <Select
          items={FEEDBACK_CATEGORY_LABELS}
          value={category}
          onValueChange={(val) => {
            if (val) setCategory(val as FeedbackCategory);
          }}
        >
          <SelectTrigger className="w-full h-9 rounded-xl">
            <SelectValue placeholder="Chọn loại góp ý" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(FeedbackCategory).map((cat) => (
              <SelectItem key={cat} value={cat}>
                {FEEDBACK_CATEGORY_LABELS[cat]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="feedback-content"
            className="text-xs font-semibold text-foreground"
          >
            Nội dung <span className="text-destructive">*</span>
          </label>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {content.length}/{MAX_CONTENT_LENGTH}
          </span>
        </div>
        <Textarea
          id="feedback-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            contextLabel
              ? "Mô tả lỗi sai ở câu/nội dung này (sai đáp án, lỗi chính tả, audio mờ...)..."
              : "Mô tả lỗi gặp phải hoặc ý tưởng cải thiện..."
          }
          rows={4}
          maxLength={MAX_CONTENT_LENGTH}
          className="rounded-xl resize-none text-sm"
        />
        <p
          className={
            trimmedLength > 0 && trimmedLength < 5
              ? "text-[11px] text-amber-600 dark:text-amber-400 font-medium"
              : "text-[11px] text-muted-foreground"
          }
        >
          {trimmedLength > 0 && trimmedLength < 5
            ? `Cần tối thiểu 5 ký tự để gửi (còn thiếu ${5 - trimmedLength} ký tự).`
            : "Tối thiểu 5 ký tự."}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">
            Ảnh chụp màn hình ({attachments.length}/{MAX_FEEDBACK_IMAGES})
          </span>
          <span className="text-[11px] text-muted-foreground">
            Dán Ctrl+V • tối đa 5 MB/ảnh
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            const selected = Array.from(e.target.files ?? []);
            addFiles(selected);
            e.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          {attachments.map((item) => (
            <div
              key={item.id}
              className="relative size-20 rounded-xl border border-border overflow-hidden bg-muted/40 group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt="Ảnh đính kèm"
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAttachment(item.id)}
                aria-label="Gỡ ảnh đính kèm"
                className="absolute top-1 right-1 size-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-90 hover:bg-black cursor-pointer"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}

          {attachments.length < MAX_FEEDBACK_IMAGES && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-20 px-4 rounded-xl border border-dashed border-border hover:border-primary/60 hover:bg-primary/5 text-xs text-muted-foreground hover:text-foreground flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ImagePlus className="size-4.5" />
              <span>Chọn ảnh</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
        <div>
          {isLoggedIn && (
            <Link
              href="/feedbacks"
              onClick={onClose}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <span>Góp ý của tôi</span>
              <ArrowRight className="size-3" />
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={submitMutation.isPending}
            className="rounded-xl cursor-pointer"
          >
            Đóng
          </Button>
          <Button
            type="submit"
            disabled={submitMutation.isPending || trimmedLength < 5}
            className="rounded-xl font-semibold cursor-pointer min-w-[120px]"
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin mr-1.5" />
                Đang gửi...
              </>
            ) : (
              "Gửi góp ý"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
