import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { accountService } from "@/services/account-service";
import { useAuthStore } from "@/store/use-auth-store";

export const USER_SESSIONS_QUERY_KEY = ["account", "sessions"] as const;

export function useUserSessions() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const logoutState = useAuthStore((s) => s.logoutState);

  const sessionsQuery = useQuery({
    queryKey: USER_SESSIONS_QUERY_KEY,
    queryFn: accountService.getSessions,
    enabled: isAuthenticated,
  });

  const revokeMutation = useMutation({
    mutationFn: ({ sessionId }: { sessionId: string; isCurrent: boolean }) =>
      accountService.revokeSession(sessionId),
    onSuccess: (_data, variables) => {
      if (variables.isCurrent) {
        queryClient.clear();
        logoutState();
        toast.success("Đã đăng xuất thiết bị hiện tại.");
        return;
      }

      queryClient.invalidateQueries({ queryKey: USER_SESSIONS_QUERY_KEY });
      toast.success("Đã đăng xuất thiết bị thành công.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Không thể đăng xuất thiết bị.");
    },
  });

  const revokeOthersMutation = useMutation({
    mutationFn: () => accountService.revokeOtherSessions(),
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: USER_SESSIONS_QUERY_KEY });
      toast.success(
        count > 0
          ? `Đã đăng xuất ${count} thiết bị khác.`
          : "Không có thiết bị nào khác đang đăng nhập."
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể đăng xuất các thiết bị khác."
      );
    },
  });

  return {
    sessions: sessionsQuery.data ?? [],
    isLoading: sessionsQuery.isLoading,
    isError: sessionsQuery.isError,
    refetch: sessionsQuery.refetch,
    revokeSession: revokeMutation.mutateAsync,
    isRevoking: revokeMutation.isPending,
    revokingId: revokeMutation.variables?.sessionId,
    revokeOtherSessions: revokeOthersMutation.mutateAsync,
    isRevokingOthers: revokeOthersMutation.isPending,
  };
}
