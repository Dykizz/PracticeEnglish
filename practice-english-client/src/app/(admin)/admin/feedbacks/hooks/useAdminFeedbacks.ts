import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { feedbackService } from "@/services/feedback-service";
import { usePermissions } from "@/hooks/use-permissions";
import { AppPermissions } from "@/types/auth";
import {
  AdminFeedbackListResponseDto,
  AdminFeedbackQueryParams,
  CreateAdminFeedbackMessageInput,
  UpdateFeedbackStatusDto,
} from "@/types/feedback";
import { UnreadCountDto } from "@/types/notification";

export function useAdminFeedbacks(queryParams: AdminFeedbackQueryParams) {
  const queryClient = useQueryClient();
  const { hasPermission } = usePermissions();
  const canView = hasPermission(AppPermissions.Feedbacks.View);

  const listQuery = useQuery({
    queryKey: ["admin", "feedbacks", "list", queryParams],
    queryFn: () => feedbackService.getAdminFeedbacks(queryParams),
    enabled: canView,
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
  });

  const invalidateFeedbacks = (targetId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["admin", "feedbacks", "list"] });
    queryClient.invalidateQueries({
      queryKey: ["admin", "feedbacks", "unread-count"],
    });
    if (targetId) {
      queryClient.invalidateQueries({
        queryKey: ["admin", "feedbacks", "detail", targetId],
      });
    }
  };

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateFeedbackStatusDto;
    }) => feedbackService.updateAdminFeedbackStatus(id, payload),
    onSuccess: (_, vars) => {
      invalidateFeedbacks(vars.id);
      toast.success("Đã cập nhật trạng thái góp ý.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể cập nhật trạng thái.");
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CreateAdminFeedbackMessageInput;
    }) => feedbackService.addAdminMessage(id, payload),
    onSuccess: (_, vars) => {
      invalidateFeedbacks(vars.id);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể gửi phản hồi.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => feedbackService.deleteAdminFeedback(id),
    onSuccess: () => {
      invalidateFeedbacks();
      toast.success("Đã xóa góp ý.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xóa góp ý.");
    },
  });

  return {
    canView,
    listData: listQuery.data,
    isLoading: listQuery.isLoading,
    isFetching: listQuery.isFetching,
    isError: listQuery.isError,
    refetch: listQuery.refetch,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
    sendAdminMessage: sendMessageMutation.mutateAsync,
    isSendingMessage: sendMessageMutation.isPending,
    deleteFeedback: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}

export function useAdminFeedbackDetail(
  feedbackId: string | null,
  enabled: boolean
) {
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: ["admin", "feedbacks", "detail", feedbackId],
    queryFn: async () => {
      const data = await feedbackService.getAdminFeedbackDetail(feedbackId!);
      queryClient.setQueriesData<AdminFeedbackListResponseDto>(
        { queryKey: ["admin", "feedbacks", "list"] },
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
      queryClient.setQueryData<UnreadCountDto>(
        ["admin", "feedbacks", "unread-count"],
        (old) =>
          old
            ? { unreadCount: Math.max(0, old.unreadCount - 1) }
            : old
      );
      void queryClient.invalidateQueries({
        queryKey: ["admin", "feedbacks", "unread-count"],
      });
      return data;
    },
    enabled: enabled && Boolean(feedbackId),
  });

  return {
    detail: detailQuery.data,
    isLoadingDetail: detailQuery.isLoading,
    isFetchingDetail: detailQuery.isFetching,
    refetchDetail: detailQuery.refetch,
  };
}
