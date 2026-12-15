"use client";

import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { ExternalLink, Loader2, MessageSquareText, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { FeedbackMessageComposer } from "@/components/common/FeedbackMessageComposer";
import { FeedbackThreadList } from "@/components/common/FeedbackThreadList";
import { feedbackService } from "@/services/feedback-service";
import {
  AdminFeedbackDetailDto,
  CreateAdminFeedbackMessageInput,
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_LABELS,
  FeedbackStatus,
  parseFeedbackContent,
} from "@/types/feedback";

export interface FeedbackDetailPanelProps {
  detail?: AdminFeedbackDetailDto;
  isLoading: boolean;
  hasSelection: boolean;
  canManage: boolean;
  canDelete: boolean;
  isUpdatingStatus: boolean;
  isSendingMessage: boolean;
  onUpdateStatus: (id: string, status: FeedbackStatus) => Promise<unknown>;
  onSendMessage: (
    id: string,
    payload: CreateAdminFeedbackMessageInput
  ) => Promise<unknown>;
  onRequestDelete?: (detail: AdminFeedbackDetailDto) => void;
  compact?: boolean;
}

export function FeedbackDetailPanel({
  detail,
  isLoading,
  hasSelection,
  canManage,
  canDelete,
  isUpdatingStatus,
  isSendingMessage,
  onUpdateStatus,
  onSendMessage,
  onRequestDelete,
  compact = false,
}: FeedbackDetailPanelProps) {
  if (!hasSelection) {
    return (
      <div className="rounded-2xl border border-dashed border-border/80 bg-card/50 min-h-[420px] flex flex-col items-center justify-center p-8 text-center space-y-2.5">
        <div className="size-12 rounded-2xl bg-muted/70 text-muted-foreground flex items-center justify-center">
          <MessageSquareText className="size-6" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h3 className="text-sm font-bold text-foreground">
            Chọn một góp ý để xem chi tiết
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Bấm vào bất kỳ góp ý nào ở danh sách bên trái để xem ảnh đính kèm,
            cập nhật trạng thái và trao đổi trực tiếp.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading || !detail) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-4">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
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
      <FeedbackDetailBody
        key={detail.id}
        detail={detail}
        canManage={canManage}
        canDelete={canDelete}
        isUpdatingStatus={isUpdatingStatus}
        isSendingMessage={isSendingMessage}
        onUpdateStatus={onUpdateStatus}
        onSendMessage={onSendMessage}
        onRequestDelete={onRequestDelete}
      />
    </div>
  );
}

interface FeedbackDetailModalProps
  extends Omit<FeedbackDetailPanelProps, "compact" | "hasSelection"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeedbackDetailModal({
  open,
  onOpenChange,
  ...panelProps
}: FeedbackDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl rounded-2xl p-5 gap-4 border-border/80">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            Chi tiết góp ý &amp; Trao đổi
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Xem nội dung, ảnh đính kèm, cập nhật trạng thái và trao đổi với
            người dùng.
          </DialogDescription>
        </DialogHeader>

        <FeedbackDetailPanel {...panelProps} hasSelection={open} compact />
      </DialogContent>
    </Dialog>
  );
}

function FeedbackDetailBody({
  detail,
  canManage,
  canDelete,
  isUpdatingStatus,
  isSendingMessage,
  onUpdateStatus,
  onSendMessage,
  onRequestDelete,
}: {
  detail: AdminFeedbackDetailDto;
  canManage: boolean;
  canDelete: boolean;
  isUpdatingStatus: boolean;
  isSendingMessage: boolean;
  onUpdateStatus: (id: string, status: FeedbackStatus) => Promise<unknown>;
  onSendMessage: (
    id: string,
    payload: CreateAdminFeedbackMessageInput
  ) => Promise<unknown>;
  onRequestDelete?: (detail: AdminFeedbackDetailDto) => void;
}) {
  const parsedContent = parseFeedbackContent(detail.content);

  return (
    <div className="space-y-3.5">
      {/* Header: Người gửi + Đổi trạng thái nhanh + Xóa */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-border/60">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-foreground">
              {detail.isAnonymous
                ? "Khách ẩn danh"
                : detail.userFullName || "Thành viên"}
            </span>
            <Badge variant="secondary" className="text-[11px]">
              {FEEDBACK_CATEGORY_LABELS[detail.category]}
            </Badge>
          </div>
          <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {detail.isAnonymous
              ? detail.contactEmail && <span>{detail.contactEmail}</span>
              : detail.userEmail && <span>{detail.userEmail}</span>}
            {(detail.userEmail || detail.contactEmail) && <span>•</span>}
            <span className="tabular-nums">
              {format(new Date(detail.createdAt), "dd/MM/yyyy HH:mm", {
                locale: vi,
              })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Select
            items={FEEDBACK_STATUS_LABELS}
            value={detail.status}
            disabled={!canManage || isUpdatingStatus}
            onValueChange={(val) => {
              if (val && val !== detail.status) {
                onUpdateStatus(detail.id, val as FeedbackStatus);
              }
            }}
          >
            <SelectTrigger className="w-40 h-8 rounded-xl text-xs bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(FeedbackStatus).map((st) => (
                <SelectItem key={st} value={st}>
                  {FEEDBACK_STATUS_LABELS[st]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isUpdatingStatus && (
            <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
          )}

          {canDelete && onRequestDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRequestDelete(detail)}
              aria-label="Xóa góp ý"
              title="Xóa góp ý"
              className="size-8 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Nội dung góp ý gốc + metadata kỹ thuật thu gọn */}
      <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5 space-y-2">
        {parsedContent.context && (
          <div className="text-xs font-semibold text-primary">
            {parsedContent.context}
          </div>
        )}
        <div className="text-sm text-foreground whitespace-pre-wrap break-words leading-relaxed max-h-36 overflow-y-auto">
          {parsedContent.body}
        </div>
        {detail.pageUrl && (
          <div
            className="pt-1.5 border-t border-border/50 text-[11px] text-muted-foreground font-mono truncate"
            title={
              detail.userAgent
                ? `Trang: ${detail.pageUrl}\nThiết bị: ${detail.userAgent}`
                : detail.pageUrl
            }
          >
            Trang: {detail.pageUrl}
          </div>
        )}
      </div>

      {detail.attachmentUrls.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-foreground">
            Ảnh chụp màn hình ({detail.attachmentUrls.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {detail.attachmentUrls.map((url, idx) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="group relative size-16 rounded-xl border border-border overflow-hidden bg-muted/40"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Ảnh góp ý ${idx + 1}`}
                  className="size-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute bottom-1 right-1 size-4.5 rounded bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ExternalLink className="size-2.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Luồng trao đổi 2 chiều */}
      {detail.isAnonymous ? (
        <div className="rounded-xl border border-border/70 bg-muted/35 px-3.5 py-3 text-xs text-muted-foreground">
          Góp ý này do khách ẩn danh gửi nên không có tài khoản để trao đổi qua
          lại trên ứng dụng.
          {detail.contactEmail
            ? ` Bạn có thể liên hệ trực tiếp qua email: ${detail.contactEmail}`
            : ""}
        </div>
      ) : (
        <div className="space-y-2.5 pt-1 border-t border-border/60">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-foreground">
              Trao đổi với người dùng (
              {detail.totalMessageCount ?? detail.messages.length})
            </span>
            {detail.handledByName && detail.repliedAt && (
              <span className="text-[11px] text-muted-foreground">
                Phản hồi gần nhất bởi{" "}
                <span className="font-medium text-foreground">
                  {detail.handledByName}
                </span>{" "}
                lúc{" "}
                {format(new Date(detail.repliedAt), "dd/MM/yyyy HH:mm", {
                  locale: vi,
                })}
              </span>
            )}
          </div>

          <FeedbackThreadList
            key={detail.id}
            initialMessages={detail.messages}
            initialHasMore={detail.hasMoreMessages}
            viewerIsAdmin
            emptyText="Chưa có tin nhắn nào. Hãy gửi phản hồi đầu tiên cho người dùng."
            onFetchOlder={(beforeId) =>
              feedbackService.getAdminFeedbackMessages(detail.id, beforeId, 10)
            }
          />

          {canManage && (
            <FeedbackMessageComposer
              isSubmitting={isSendingMessage}
              placeholder="Nhập phản hồi hoặc dán ảnh (Ctrl+V) gửi tới người dùng..."
              showResolveAction
              onSubmit={async (content, attachments, nextStatus) => {
                await onSendMessage(detail.id, {
                  content,
                  attachments,
                  status: nextStatus,
                });
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
