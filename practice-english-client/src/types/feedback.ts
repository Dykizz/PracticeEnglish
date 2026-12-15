import { PagedResult } from "@/types/api";

export enum FeedbackCategory {
  BugReport = "BugReport",
  FeatureRequest = "FeatureRequest",
  ContentIssue = "ContentIssue",
  Experience = "Experience",
  Other = "Other",
}

export enum FeedbackStatus {
  New = "New",
  InProgress = "InProgress",
  Resolved = "Resolved",
  Closed = "Closed",
}

export enum FeedbackSourceFilter {
  All = "all",
  User = "user",
  Anonymous = "anonymous",
}

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  [FeedbackCategory.BugReport]: "Báo lỗi hệ thống",
  [FeedbackCategory.FeatureRequest]: "Đề xuất tính năng",
  [FeedbackCategory.ContentIssue]: "Góp ý nội dung học",
  [FeedbackCategory.Experience]: "Trải nghiệm giao diện",
  [FeedbackCategory.Other]: "Khác",
};

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  [FeedbackStatus.New]: "Mới tiếp nhận",
  [FeedbackStatus.InProgress]: "Đang xử lý",
  [FeedbackStatus.Resolved]: "Đã giải quyết",
  [FeedbackStatus.Closed]: "Đã đóng",
};

export const FEEDBACK_STATUS_BADGE_CLASSES: Record<FeedbackStatus, string> = {
  [FeedbackStatus.New]:
    "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  [FeedbackStatus.InProgress]:
    "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  [FeedbackStatus.Resolved]:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  [FeedbackStatus.Closed]: "border-border bg-muted text-muted-foreground",
};

export interface CreateFeedbackInput {
  category: FeedbackCategory;
  content: string;
  contactEmail?: string;
  pageUrl?: string;
  website?: string;
  attachments?: File[];
}

export interface FeedbackSubmitResultDto {
  id: string;
  createdAt: string;
}

export interface FeedbackMessageDto {
  id: string;
  isFromAdmin: boolean;
  senderName: string;
  content: string;
  attachmentUrls: string[];
  createdAt: string;
}

export interface FeedbackMessagePageDto {
  items: FeedbackMessageDto[];
  hasMore: boolean;
}

export interface CreateFeedbackMessageInput {
  content?: string;
  attachments?: File[];
}

export interface CreateAdminFeedbackMessageInput extends CreateFeedbackMessageInput {
  status?: FeedbackStatus;
}

export interface UpdateFeedbackStatusDto {
  status: FeedbackStatus;
}

export interface MyFeedbackItemDto {
  id: string;
  category: FeedbackCategory;
  status: FeedbackStatus;
  content: string;
  pageUrl?: string | null;
  attachmentUrls: string[];
  messageCount: number;
  hasAdminReply: boolean;
  isUnread: boolean;
  lastMessagePreview?: string | null;
  lastMessageAt?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MyFeedbackDetailDto {
  id: string;
  category: FeedbackCategory;
  status: FeedbackStatus;
  content: string;
  pageUrl?: string | null;
  attachmentUrls: string[];
  messages: FeedbackMessageDto[];
  totalMessageCount: number;
  hasMoreMessages: boolean;
  repliedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackSummaryCountsDto {
  total: number;
  newCount: number;
  inProgressCount: number;
  resolvedCount: number;
  closedCount: number;
  unreadCount: number;
}

export interface MyFeedbackListResponseDto {
  page: PagedResult<MyFeedbackItemDto>;
  summary: FeedbackSummaryCountsDto;
}

export interface AdminFeedbackQueryParams {
  pageNumber?: number;
  pageSize?: number;
  status?: FeedbackStatus;
  category?: FeedbackCategory;
  source?: FeedbackSourceFilter;
  search?: string;
  onlyUnread?: boolean;
}

export interface AdminFeedbackItemDto {
  id: string;
  isAnonymous: boolean;
  userId?: string | null;
  userFullName?: string | null;
  userEmail?: string | null;
  contactEmail?: string | null;
  category: FeedbackCategory;
  status: FeedbackStatus;
  content: string;
  pageUrl?: string | null;
  attachmentCount: number;
  messageCount: number;
  hasAdminReply: boolean;
  isUnread: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminFeedbackDetailDto {
  id: string;
  isAnonymous: boolean;
  userId?: string | null;
  userFullName?: string | null;
  userEmail?: string | null;
  contactEmail?: string | null;
  category: FeedbackCategory;
  status: FeedbackStatus;
  content: string;
  pageUrl?: string | null;
  userAgent?: string | null;
  attachmentUrls: string[];
  messages: FeedbackMessageDto[];
  totalMessageCount: number;
  hasMoreMessages: boolean;
  handledByName?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminFeedbackListResponseDto {
  page: PagedResult<AdminFeedbackItemDto>;
  summary: FeedbackSummaryCountsDto;
}

export function parseFeedbackContent(raw: string): {
  context: string | null;
  body: string;
} {
  const match = raw.match(/^\[Ngữ cảnh:\s*(.+?)\]\r?\n([\s\S]*)$/);
  if (!match) {
    return { context: null, body: raw };
  }
  const context = match[1].trim();
  return {
    context: context || null,
    body: match[2],
  };
}
