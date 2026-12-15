import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { usePermissions } from "@/hooks/use-permissions";
import { notificationService } from "@/services/notification-service";
import { AppPermissions } from "@/types/auth";
import {
  AdminNotificationQueryParams,
  CreateAdminNotificationInput,
} from "@/types/notification";

export function useAdminNotifications(params: AdminNotificationQueryParams) {
  const queryClient = useQueryClient();
  const { hasPermission } = usePermissions();
  const canView = hasPermission(AppPermissions.Notifications.View);

  const listQuery = useQuery({
    queryKey: ["admin", "notifications", "list", params],
    queryFn: () => notificationService.getAdminNotifications(params),
    enabled: canView,
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
  });

  const invalidateNotifications = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["admin", "notifications", "list"],
      }),
      queryClient.refetchQueries({
        queryKey: ["admin", "notifications", "list"],
        type: "active",
      }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateAdminNotificationInput) =>
      notificationService.createAdminNotification(payload),
    onSuccess: async (res) => {
      await invalidateNotifications();
      toast.success(
        res.isBroadcast
          ? "Đã phát thông báo tới toàn bộ người dùng."
          : `Đã gửi thông báo tới ${res.recipientCount} người dùng.`
      );
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể phát thông báo.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationService.deleteAdminNotification(id),
    onSuccess: async () => {
      await invalidateNotifications();
      toast.success("Đã thu hồi & xóa thông báo.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xóa thông báo.");
    },
  });

  return {
    canView,
    listData: listQuery.data,
    isLoading: listQuery.isLoading,
    isFetching: listQuery.isFetching,
    isError: listQuery.isError,
    refetch: listQuery.refetch,
    createNotification: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteNotification: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
