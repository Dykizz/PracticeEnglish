import { apiClient } from "@/lib/api-client";
import { compressImage } from "@/lib/media-compressor";
import { ApiResponse } from "@/types/api";
import {
  AdminFeedbackDetailDto,
  AdminFeedbackListResponseDto,
  AdminFeedbackQueryParams,
  CreateAdminFeedbackMessageInput,
  CreateFeedbackInput,
  CreateFeedbackMessageInput,
  FeedbackMessageDto,
  FeedbackMessagePageDto,
  FeedbackStatus,
  FeedbackSubmitResultDto,
  MyFeedbackDetailDto,
  MyFeedbackListResponseDto,
  UpdateFeedbackStatusDto,
} from "@/types/feedback";
import { UnreadCountDto } from "@/types/notification";

async function fetchFeedbackMessagesPage(
  endpoint: string,
  beforeId?: string,
  take = 10
): Promise<FeedbackMessagePageDto> {
  const response = await apiClient.get<ApiResponse<FeedbackMessagePageDto>>(
    endpoint,
    {
      params: {
        take,
        ...(beforeId ? { beforeId } : {}),
      },
    }
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || "Không thể tải thêm tin nhắn cũ."
    );
  }

  return response.data.data;
}

async function appendCompressedAttachments(
  formData: FormData,
  attachments?: File[]
): Promise<void> {
  if (!attachments || attachments.length === 0) return;

  const compressedFiles = await Promise.all(
    attachments.map((file) =>
      compressImage(file, {
        outputType: "image/webp",
        quality: 0.82,
        maxWidth: 1600,
        maxHeight: 1600,
      })
    )
  );

  for (const file of compressedFiles) {
    formData.append("attachments", file);
  }
}

export const feedbackService = {
  async submitFeedback(
    input: CreateFeedbackInput
  ): Promise<FeedbackSubmitResultDto> {
    const formData = new FormData();
    formData.append("category", input.category);
    formData.append("content", input.content.trim());

    if (input.contactEmail?.trim()) {
      formData.append("contactEmail", input.contactEmail.trim());
    }
    if (input.pageUrl?.trim()) {
      formData.append("pageUrl", input.pageUrl.trim());
    }
    if (input.website) {
      formData.append("website", input.website);
    }

    await appendCompressedAttachments(formData, input.attachments);

    const response = await apiClient.post<ApiResponse<FeedbackSubmitResultDto>>(
      "/feedbacks",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Không thể gửi góp ý.");
    }

    return response.data.data;
  },

  async getMyFeedbacks(params?: {
    pageNumber?: number;
    pageSize?: number;
    status?: FeedbackStatus;
    onlyUnread?: boolean;
  }): Promise<MyFeedbackListResponseDto> {
    const response = await apiClient.get<
      ApiResponse<MyFeedbackListResponseDto>
    >("/feedbacks/mine", {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        ...(params?.status ? { status: params.status } : {}),
        ...(params?.onlyUnread ? { onlyUnread: true } : {}),
      },
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải danh sách góp ý của bạn."
      );
    }

    return response.data.data;
  },

  async getMyFeedbackDetail(id: string): Promise<MyFeedbackDetailDto> {
    const response = await apiClient.get<ApiResponse<MyFeedbackDetailDto>>(
      `/feedbacks/mine/${id}`
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết góp ý."
      );
    }

    return response.data.data;
  },

  async getMyFeedbackMessages(
    feedbackId: string,
    beforeId?: string,
    take = 10
  ): Promise<FeedbackMessagePageDto> {
    return fetchFeedbackMessagesPage(
      `/feedbacks/mine/${feedbackId}/messages`,
      beforeId,
      take
    );
  },

  async addUserMessage(
    feedbackId: string,
    payload: CreateFeedbackMessageInput
  ): Promise<FeedbackMessageDto> {
    const formData = new FormData();
    if (payload.content?.trim()) {
      formData.append("content", payload.content.trim());
    }
    await appendCompressedAttachments(formData, payload.attachments);

    const response = await apiClient.post<ApiResponse<FeedbackMessageDto>>(
      `/feedbacks/${feedbackId}/messages`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Không thể gửi phản hồi.");
    }

    return response.data.data;
  },

  async getAdminUnreadCount(): Promise<UnreadCountDto> {
    const response = await apiClient.get<ApiResponse<UnreadCountDto>>(
      "/admin/feedbacks/unread-count"
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải số góp ý chưa đọc."
      );
    }

    return response.data.data;
  },

  async getAdminFeedbacks(
    params: AdminFeedbackQueryParams
  ): Promise<AdminFeedbackListResponseDto> {
    const response = await apiClient.get<
      ApiResponse<AdminFeedbackListResponseDto>
    >("/admin/feedbacks", { params });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải danh sách góp ý."
      );
    }

    return response.data.data;
  },

  async getAdminFeedbackDetail(id: string): Promise<AdminFeedbackDetailDto> {
    const response = await apiClient.get<ApiResponse<AdminFeedbackDetailDto>>(
      `/admin/feedbacks/${id}`
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể tải chi tiết góp ý."
      );
    }

    return response.data.data;
  },

  async getAdminFeedbackMessages(
    feedbackId: string,
    beforeId?: string,
    take = 10
  ): Promise<FeedbackMessagePageDto> {
    return fetchFeedbackMessagesPage(
      `/admin/feedbacks/${feedbackId}/messages`,
      beforeId,
      take
    );
  },

  async updateAdminFeedbackStatus(
    id: string,
    payload: UpdateFeedbackStatusDto
  ): Promise<AdminFeedbackDetailDto> {
    const response = await apiClient.patch<ApiResponse<AdminFeedbackDetailDto>>(
      `/admin/feedbacks/${id}/status`,
      payload
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message || "Không thể cập nhật trạng thái góp ý."
      );
    }

    return response.data.data;
  },

  async addAdminMessage(
    feedbackId: string,
    payload: CreateAdminFeedbackMessageInput
  ): Promise<AdminFeedbackDetailDto> {
    const formData = new FormData();
    if (payload.content?.trim()) {
      formData.append("content", payload.content.trim());
    }
    if (payload.status) {
      formData.append("status", payload.status);
    }
    await appendCompressedAttachments(formData, payload.attachments);

    const response = await apiClient.post<ApiResponse<AdminFeedbackDetailDto>>(
      `/admin/feedbacks/${feedbackId}/messages`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Không thể gửi phản hồi.");
    }

    return response.data.data;
  },

  async deleteAdminFeedback(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/admin/feedbacks/${id}`
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Không thể xóa góp ý.");
    }
  },
};
