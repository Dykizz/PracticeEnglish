"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { ExternalLink, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FeedbackMessageComposer } from "@/components/common/FeedbackMessageComposer";
import { FeedbackThreadList } from "@/components/common/FeedbackThreadList";
import { feedbackService } from "@/services/feedback-service";
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_BADGE_CLASSES,
  FEEDBACK_STATUS_LABELS,
  FeedbackStatus,
  MyFeedbackDetailDto,
  MyFeedbackListResponseDto,
  parseFeedbackContent,
} from "@/types/feedback";

interface UserFeedbackDetailPanelProps {
  feedbackId: string | null;
  detail?: MyFeedbackDetailDto;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  compact?: boolean;
}

export function UserFeedbackDetailPanel({
  feedbackId,
  detail,
  isLoading,
  isError,
  onRetry,
  compact = false,
}: UserFeedbackDetailPanelProps) {
  if (!feedbackId) {
    return (
      <div className="rounded-2xl border border-dashed border-border/80 bg-card/50 min-h-[360px] flex flex-col items-center justify-center p-8 text-center space-y-2.5">
        <div className="size-12 rounded-2xl bg-muted/70 text-muted-foreground flex items-center justify-center">
          <MessageSquareText className="size-6" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h3 className="text-sm font-bold text-foreground">
            Chọn một góp ý để xem chi tiết
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Bấm vào góp ý ở danh sách bên trái để xem ảnh đính kèm, trạng thái
            xử lý và trao đổi với Quản trị viên.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-3">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card py-10 text-center space-y-2.5">
        <p className="text-sm text-destructive">
          Không thể tải chi tiết góp ý.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="rounded-xl cursor-pointer"
        >
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "space-y-3.5"
          : "rounded-2xl border border-border/75 bg-card p-4 sm:p-5 shadow-2xs space-y-3.5"
      }
    >
      <UserFeedbackDetailBody key={detail.id} detail={detail} />
    </div>
  );
}

function UserFeedbackDetailBody({ detail }: { detail: MyFeedbackDetailDto }) {
  const queryClient = useQueryClient();

  const sendMutation = useMutation({
    mutationFn: ({
      content,
      attachments,
    }: {
      content: string;
      attachments: File[];
    }) => feedbackService.addUserMessage(detail.id, { content, attachments }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["feedbacks", "mine", "detail", detail.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["feedbacks", "mine", "list"],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể gửi phản hồi.");
    },
  });

  const parsedDetail = parseFeedbackContent(detail.content);
  const isClosed = detail.status === FeedbackStatus.Closed;

  return (
    <div className="space-y-3.5">
      <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground/85">
              {FEEDBACK_CATEGORY_LABELS[detail.category]}
            </span>{" "}
            •{" "}
            <span className="tabular-nums">
              {format(new Date(detail.createdAt), "dd/MM/yyyy HH:mm", {
                locale: vi,
              })}
            </span>
          </span>
          <Badge
            variant="outline"
            className={FEEDBACK_STATUS_BADGE_CLASSES[detail.status]}
          >
            {FEEDBACK_STATUS_LABELS[detail.status]}
          </Badge>
        </div>

        {parsedDetail.context && (
          <div className="text-xs font-semibold text-primary">
            {parsedDetail.context}
          </div>
        )}

        <p className="text-sm text-foreground whitespace-pre-wrap break-words leading-relaxed max-h-36 overflow-y-auto">
          {parsedDetail.body}
        </p>

        {detail.attachmentUrls.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {detail.attachmentUrls.map((url, idx) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="group relative size-16 rounded-lg border border-border overflow-hidden bg-muted/40"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Ảnh đính kèm ${idx + 1}`}
                  className="size-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute bottom-1 right-1 size-4 rounded bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ExternalLink className="size-2.5" />
                </span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-foreground">
          Trao đổi ({detail.totalMessageCount ?? detail.messages.length})
        </div>
        <FeedbackThreadList
          key={detail.id}
          initialMessages={detail.messages}
          initialHasMore={detail.hasMoreMessages}
          viewerIsAdmin={false}
          emptyText="Chưa có phản hồi nào. Quản trị viên sẽ xem xét và trả lời bạn sớm."
          onFetchOlder={(beforeId) =>
            feedbackService.getMyFeedbackMessages(detail.id, beforeId, 10)
          }
        />
      </div>

      {isClosed ? (
        <div className="rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground text-center">
          Góp ý này đã được đóng, không thể gửi thêm phản hồi.
        </div>
      ) : (
        <FeedbackMessageComposer
          isSubmitting={sendMutation.isPending}
          placeholder={
            detail.status === FeedbackStatus.Resolved
              ? "Cần làm rõ thêm? Nhắn hoặc dán ảnh (Ctrl+V) để mở lại trao đổi..."
              : "Nhập phản hồi hoặc dán ảnh (Ctrl+V)..."
          }
          onSubmit={async (content, attachments) => {
            await sendMutation.mutateAsync({ content, attachments });
          }}
        />
      )}
    </div>
  );
}

interface UserFeedbackThreadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feedbackId: string | null;
  detail?: MyFeedbackDetailDto;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function UserFeedbackThreadDialog({
  open,
  onOpenChange,
  feedbackId,
  detail,
  isLoading,
  isError,
  onRetry,
}: UserFeedbackThreadDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-xl rounded-2xl p-5 gap-4 border-border/80">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            Chi tiết góp ý &amp; Trao đổi
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Trao đổi trực tiếp với Quản trị viên về góp ý này.
          </DialogDescription>
        </DialogHeader>

        <UserFeedbackDetailPanel
          feedbackId={feedbackId}
          detail={detail}
          isLoading={isLoading}
          isError={isError}
          onRetry={onRetry}
          compact
        />
      </DialogContent>
    </Dialog>
  );
}

export function markFeedbackReadInUserCache(
  queryClient: ReturnType<typeof useQueryClient>,
  feedbackId: string
) {
  queryClient.setQueriesData<MyFeedbackListResponseDto>(
    { queryKey: ["feedbacks", "mine", "list"] },
    (old) => {
      if (!old) return old;
      const target = old.page.items.find((x) => x.id === feedbackId);
      if (!target || !target.isUnread) return old;

      return {
        page: {
          ...old.page,
          items: old.page.items.map((item) =>
            item.id === feedbackId ? { ...item, isUnread: false } : item
          ),
        },
        summary: {
          ...old.summary,
          unreadCount: Math.max(0, old.summary.unreadCount - 1),
        },
      };
    }
  );
}
