"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FeedbackMessageDto, FeedbackMessagePageDto } from "@/types/feedback";

interface FeedbackThreadListProps {
  initialMessages: FeedbackMessageDto[];
  initialHasMore?: boolean;
  viewerIsAdmin: boolean;
  emptyText?: string;
  onFetchOlder?: (beforeId: string) => Promise<FeedbackMessagePageDto>;
}

function mergeAndSortMessages(
  older: FeedbackMessageDto[],
  latest: FeedbackMessageDto[]
): FeedbackMessageDto[] {
  if (older.length === 0) {
    return latest;
  }

  const byId = new Map<string, FeedbackMessageDto>();
  for (const msg of older) {
    byId.set(msg.id, msg);
  }
  for (const msg of latest) {
    byId.set(msg.id, msg);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const timeDiff =
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });
}

export function FeedbackThreadList({
  initialMessages,
  initialHasMore = false,
  viewerIsAdmin,
  emptyText = "Chưa có phản hồi nào trong trao đổi này.",
  onFetchOlder,
}: FeedbackThreadListProps) {
  const [olderHistory, setOlderHistory] = useState<FeedbackMessageDto[]>([]);
  const [hasMoreOverride, setHasMoreOverride] = useState<boolean | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [loadOlderError, setLoadOlderError] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const didInitialScrollRef = useRef(false);
  const prevLastMessageIdRef = useRef<string | null>(null);
  const isFetchingOlderRef = useRef(false);
  const pendingPrependAnchorRef = useRef<{
    scrollHeight: number;
    scrollTop: number;
  } | null>(null);

  const messages = useMemo(
    () => mergeAndSortMessages(olderHistory, initialMessages),
    [olderHistory, initialMessages]
  );

  const hasMoreOlder = hasMoreOverride ?? initialHasMore;

  useLayoutEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    // 1. Giữ nguyên vị trí đang đọc sau khi chèn thêm tin nhắn cũ ở phía trên
    if (pendingPrependAnchorRef.current) {
      const { scrollHeight: prevHeight, scrollTop: prevTop } =
        pendingPrependAnchorRef.current;
      pendingPrependAnchorRef.current = null;
      const heightDelta = el.scrollHeight - prevHeight;
      el.scrollTop = prevTop + heightDelta;
      return;
    }

    const lastMessageId =
      messages.length > 0 ? messages[messages.length - 1].id : null;

    // 2. Lần đầu mở đoạn chat -> cuộn ngay xuống tin nhắn mới nhất
    if (!didInitialScrollRef.current) {
      didInitialScrollRef.current = true;
      prevLastMessageIdRef.current = lastMessageId;
      if (lastMessageId) {
        el.scrollTop = el.scrollHeight;
      }
      return;
    }

    // 3. Khi có tin nhắn mới ở cuối (mình chat mới hoặc bên kia chat mới) -> cuộn xuống tin nhắn mới nhất
    if (lastMessageId && lastMessageId !== prevLastMessageIdRef.current) {
      prevLastMessageIdRef.current = lastMessageId;
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  const handleLoadOlder = async () => {
    if (
      !onFetchOlder ||
      isFetchingOlderRef.current ||
      !hasMoreOlder ||
      messages.length === 0
    ) {
      return;
    }

    const oldestId = messages[0].id;
    isFetchingOlderRef.current = true;
    setIsLoadingOlder(true);
    setLoadOlderError(false);

    try {
      const page = await onFetchOlder(oldestId);
      const el = scrollContainerRef.current;
      if (el && page.items.length > 0) {
        pendingPrependAnchorRef.current = {
          scrollHeight: el.scrollHeight,
          scrollTop: el.scrollTop,
        };
      }

      setOlderHistory((prev) => mergeAndSortMessages(prev, page.items));
      setHasMoreOverride(page.hasMore);
    } catch {
      setLoadOlderError(true);
    } finally {
      isFetchingOlderRef.current = false;
      setIsLoadingOlder(false);
    }
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el || !hasMoreOlder || isFetchingOlderRef.current) return;

    if (el.scrollTop <= 28) {
      void handleLoadOlder();
    }
  };

  if (messages.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/70 py-5 px-4 text-center text-xs text-muted-foreground">
        {emptyText}
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="space-y-3 max-h-[45dvh] sm:max-h-96 overflow-y-auto pr-1"
    >
      {hasMoreOlder && onFetchOlder && (
        <div className="flex items-center justify-center py-1">
          {isLoadingOlder ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Loader2 className="size-3 animate-spin" />
              Đang tải thêm tin nhắn cũ...
            </span>
          ) : (
            <button
              type="button"
              onClick={() => void handleLoadOlder()}
              className="text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            >
              {loadOlderError
                ? "Không thể tải thêm tin nhắn. Bấm để thử lại"
                : "Kéo lên hoặc bấm để xem tin nhắn cũ hơn"}
            </button>
          )}
        </div>
      )}

      {messages.map((msg) => {
        const isOwnMessage = viewerIsAdmin ? msg.isFromAdmin : !msg.isFromAdmin;
        return (
          <div
            key={msg.id}
            className={cn(
              "flex flex-col gap-1",
              isOwnMessage ? "items-end" : "items-start"
            )}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground px-1">
              <span className="font-semibold text-foreground/80">
                {msg.isFromAdmin
                  ? `${msg.senderName} (Quản trị viên)`
                  : msg.senderName}
              </span>
              <span>•</span>
              <span className="tabular-nums">
                {format(new Date(msg.createdAt), "dd/MM/yyyy HH:mm", {
                  locale: vi,
                })}
              </span>
            </div>

            {msg.content && (
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap break-words leading-relaxed",
                  isOwnMessage
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-muted/70 text-foreground border border-border/60 rounded-tl-sm"
                )}
              >
                {msg.content}
              </div>
            )}

            {msg.attachmentUrls && msg.attachmentUrls.length > 0 && (
              <div
                className={cn(
                  "flex flex-wrap gap-2 max-w-[85%]",
                  isOwnMessage ? "justify-end" : "justify-start"
                )}
              >
                {msg.attachmentUrls.map((url, idx) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative size-20 rounded-xl border border-border overflow-hidden bg-muted/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Ảnh phản hồi ${idx + 1}`}
                      className="size-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute bottom-1 right-1 size-4.5 rounded bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ExternalLink className="size-2.5" />
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
