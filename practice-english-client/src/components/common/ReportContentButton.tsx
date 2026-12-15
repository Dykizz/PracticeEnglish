"use client";

import { MessageSquareWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFeedbackModalStore } from "@/store/use-feedback-modal-store";
import { FeedbackCategory } from "@/types/feedback";

interface ReportContentButtonProps {
  contextLabel: string;
  category?: FeedbackCategory;
  label?: string;
  showLabel?: boolean;
  labelClassName?: string;
  title?: string;
  className?: string;
}

export function ReportContentButton({
  contextLabel,
  category = FeedbackCategory.ContentIssue,
  label = "Báo lỗi",
  showLabel = false,
  labelClassName,
  title = "Báo lỗi nội dung / câu hỏi",
  className,
}: ReportContentButtonProps) {
  const openFeedbackModal = useFeedbackModalStore((s) => s.openFeedbackModal);

  return (
    <Button
      type="button"
      variant="ghost"
      size={showLabel ? "sm" : "icon"}
      title={title}
      aria-label={title}
      onClick={(e) => {
        e.stopPropagation();
        openFeedbackModal({
          category,
          contextLabel,
        });
      }}
      className={cn(
        "text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/10 cursor-pointer shrink-0",
        showLabel ? "h-8 px-2.5 rounded-xl gap-1.5 text-xs font-medium" : "size-8 rounded-xl",
        className
      )}
    >
      <MessageSquareWarning className="size-3.5 shrink-0" />
      {showLabel && <span className={labelClassName}>{label}</span>}
    </Button>
  );
}
