import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  AdminNotificationBatchResultDto,
  AdminNotificationItemDto,
  AdminNotificationQueryParams,
  CreateAdminNotificationInput,
  NotificationCategoryFilter,
  NotificationListResponseDto,
  UnreadCountDto,
} from "@/types/notification";

export const notificationService = {
  async getMyNotifications(params?: {
    pageNumber?: number;
    pageSize?: number;
    onlyUnread?: boolean;
    category?: NotificationCategoryFilter;
  }): Promise<NotificationListResponseDto> {
    const response = await apiClient.get<
      ApiResponse<NotificationListResponseDto>
    >("/notifications", {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        ...(params?.onlyUnread ? { onlyUnread: true } : {}),
        ...(params?.category && params.category !== "all"
          ? { category: params.category }
          : {}),
      },
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải danh sách thông báo."
      );
    }

    return response.data.data;
  },

  async getUnreadCount(): Promise<UnreadCountDto> {
    const response = await apiClient.get<ApiResponse<UnreadCountDto>>(
      "/notifications/unread-count"
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải số thông báo chưa đọc."
      );
    }

    return response.data.data;
  },

  async markAsRead(id: string): Promise<void> {
    const response = await apiClient.patch<ApiResponse<null>>(
      `/notifications/${id}/read`
    );

    if (!response.data.success) {
      throw new Error(
        response.data.message || "Không thể đánh dấu thông báo đã đọc."
      );
    }
  },

  async markAllAsRead(): Promise<void> {
    const response = await apiClient.post<ApiResponse<null>>(
      "/notifications/read-all"
    );

    if (!response.data.success) {
      throw new Error(
        response.data.message || "Không thể đánh dấu tất cả thông báo đã đọc."
      );
    }
  },

  async deleteMyNotification(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/notifications/${id}`
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Không thể xóa thông báo.");
    }
  },

  async getAdminNotifications(
    params: AdminNotificationQueryParams
  ): Promise<PagedResult<AdminNotificationItemDto>> {
    const response = await apiClient.get<
      ApiResponse<PagedResult<AdminNotificationItemDto>>
    >("/admin/notifications", {
      params: {
        pageNumber: params.pageNumber ?? 1,
        pageSize: params.pageSize ?? 10,
        ...(params.type ? { type: params.type } : {}),
        ...(params.scope && params.scope !== "all"
          ? { scope: params.scope }
          : {}),
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
      },
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải lịch sử thông báo."
      );
    }

    return response.data.data;
  },

  async createAdminNotification(
    payload: CreateAdminNotificationInput
  ): Promise<AdminNotificationBatchResultDto> {
    const response = await apiClient.post<
      ApiResponse<AdminNotificationBatchResultDto>
    >("/admin/notifications", payload);

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể phát thông báo hệ thống."
      );
    }

    return response.data.data;
  },

  async deleteAdminNotification(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/admin/notifications/${id}`
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Không thể xóa thông báo.");
    }
  },
};
