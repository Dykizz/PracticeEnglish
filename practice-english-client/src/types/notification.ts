import { PagedResult } from "./api";

export enum NotificationType {
  SystemAnnouncement = "SystemAnnouncement",
  FeedbackReply = "FeedbackReply",
  FeedbackStatusChanged = "FeedbackStatusChanged",
  CreditAdjusted = "CreditAdjusted",
}

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  [NotificationType.SystemAnnouncement]: "Thông báo hệ thống",
  [NotificationType.FeedbackReply]: "Phản hồi góp ý",
  [NotificationType.FeedbackStatusChanged]: "Trạng thái góp ý",
  [NotificationType.CreditAdjusted]: "AI Credit",
};

export function isSafeRelativeUrl(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    !/[\r\n\0]/.test(trimmed)
  );
}

export type NotificationCategoryFilter =
  | "all"
  | "feedback"
  | "credit"
  | "system";

export interface NotificationItemDto {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  actionUrl?: string | null;
  isBroadcast: boolean;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationListResponseDto {
  page: PagedResult<NotificationItemDto>;
  unreadCount: number;
}

export interface UnreadCountDto {
  unreadCount: number;
}

export interface ForceLogoutEventDto {
  reason: string;
  isAccountLocked: boolean;
}

export interface CreateAdminNotificationInput {
  type: NotificationType;
  isBroadcast: boolean;
  targetUserIds?: string[];
  title: string;
  content: string;
  actionUrl?: string;
}

export interface AdminNotificationBatchResultDto {
  isBroadcast: boolean;
  recipientCount: number;
  firstNotificationId: string;
  createdAt: string;
}

export interface AdminNotificationQueryParams {
  pageNumber?: number;
  pageSize?: number;
  type?: NotificationType;
  scope?: "all" | "broadcast" | "personal";
  search?: string;
}

export interface AdminNotificationItemDto {
  id: string;
  isBroadcast: boolean;
  targetUserId?: string | null;
  targetUserName?: string | null;
  targetUserEmail?: string | null;
  type: NotificationType;
  title: string;
  content: string;
  actionUrl?: string | null;
  isRead: boolean;
  createdByName?: string | null;
  createdAt: string;
}
