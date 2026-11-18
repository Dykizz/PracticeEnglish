import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { accountService } from "@/services/account-service";
import { useAuthStore } from "@/store/use-auth-store";
import { UpdateAccountProfileDto } from "@/types/account";

export function useProfile() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const profileQuery = useQuery({
    queryKey: ["account", "me"],
    queryFn: accountService.getMe,
    enabled: isAuthenticated,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateAccountProfileDto) =>
      accountService.updateMe(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["account", "me"], updated);
      if (currentUser) {
        setUser({
          ...currentUser,
          fullName: updated.fullName,
          dailyGoal: updated.dailyGoal,
        });
      }
      toast.success("Đã cập nhật thông tin tài khoản.");
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    refetch: profileQuery.refetch,
    updateProfile: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}
