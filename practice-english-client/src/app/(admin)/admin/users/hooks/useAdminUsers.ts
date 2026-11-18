import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminUsersService } from "@/services/admin-users-service";
import { adminRolesService } from "@/services/admin-roles-service";
import {
  AdminUserQueryParams,
  AssignUserRolesDto,
  CreateAdminUserDto,
  LockUserDto,
} from "@/types/account";
import { usePermissions } from "@/hooks/use-permissions";
import { AppPermissions } from "@/types/auth";

export function useAdminUsers(
  queryParams: AdminUserQueryParams,
  selectedUserId: string | null
) {
  const queryClient = useQueryClient();
  const { hasPermission } = usePermissions();
  const canView = hasPermission(AppPermissions.Users.View);
  const canViewRoles = hasPermission(AppPermissions.Roles.View);

  const usersQuery = useQuery({
    queryKey: ["admin", "users", queryParams],
    queryFn: () => adminUsersService.getUsers(queryParams),
    enabled: canView,
  });

  const rolesQuery = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: adminRolesService.getRoles,
    enabled: canView && canViewRoles,
  });

  const userDetailQuery = useQuery({
    queryKey: ["admin", "users", "detail", selectedUserId],
    queryFn: () => adminUsersService.getUserDetail(selectedUserId!),
    enabled: canView && !!selectedUserId,
  });

  const invalidateUsers = (targetId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    if (targetId) {
      queryClient.invalidateQueries({
        queryKey: ["admin", "users", "detail", targetId],
      });
    }
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateAdminUserDto) =>
      adminUsersService.createUser(payload),
    onSuccess: () => {
      invalidateUsers();
      toast.success("Đã tạo trước tài khoản thành công.");
    },
  });

  const assignRolesMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AssignUserRolesDto }) =>
      adminUsersService.assignRoles(id, payload),
    onSuccess: (_, vars) => {
      invalidateUsers(vars.id);
      toast.success("Đã cập nhật vai trò tài khoản.");
    },
  });

  const lockMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: LockUserDto }) =>
      adminUsersService.setLockStatus(id, payload),
    onSuccess: (_, vars) => {
      invalidateUsers(vars.id);
      toast.success(
        vars.payload.isActive
          ? "Đã mở khóa tài khoản."
          : "Đã khóa tài khoản và thu hồi phiên đăng nhập."
      );
    },
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (id: string) => adminUsersService.revokeSession(id),
    onSuccess: () => {
      toast.success("Đã thu hồi phiên đăng nhập của tài khoản.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminUsersService.deletePendingUser(id),
    onSuccess: () => {
      invalidateUsers();
      toast.success("Đã xóa tài khoản chưa kích hoạt.");
    },
  });

  return {
    canView,
    usersPage: usersQuery.data,
    isLoading: usersQuery.isLoading,
    isError: usersQuery.isError,
    roles: rolesQuery.data ?? [],
    userDetail: userDetailQuery.data,
    isLoadingDetail: userDetailQuery.isLoading,
    createUser: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    assignRoles: assignRolesMutation.mutateAsync,
    isAssigningRoles: assignRolesMutation.isPending,
    setLockStatus: lockMutation.mutateAsync,
    isLocking: lockMutation.isPending,
    revokeSession: revokeSessionMutation.mutateAsync,
    deletePendingUser: deleteMutation.mutateAsync,
  };
}
