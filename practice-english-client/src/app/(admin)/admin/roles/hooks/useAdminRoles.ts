import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminRolesService } from "@/services/admin-roles-service";
import { CreateRoleDto, UpdateRoleDto } from "@/types/account";
import { usePermissions } from "@/hooks/use-permissions";
import { AppPermissions } from "@/types/auth";

export function useAdminRoles(selectedRoleId: string | null) {
  const queryClient = useQueryClient();
  const { hasPermission } = usePermissions();
  const canView = hasPermission(AppPermissions.Roles.View);

  const catalogQuery = useQuery({
    queryKey: ["admin", "roles", "permissions"],
    queryFn: adminRolesService.getPermissionCatalog,
    enabled: canView,
    staleTime: 5 * 60 * 1000,
  });

  const rolesQuery = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: adminRolesService.getRoles,
    enabled: canView,
  });

  const effectiveRoleId = selectedRoleId ?? rolesQuery.data?.[0]?.id ?? null;

  const roleDetailQuery = useQuery({
    queryKey: ["admin", "roles", "detail", effectiveRoleId],
    queryFn: () => adminRolesService.getRoleDetail(effectiveRoleId!),
    enabled: canView && !!effectiveRoleId,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateRoleDto) =>
      adminRolesService.createRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
      toast.success("Đã tạo vai trò mới.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateRoleDto }) =>
      adminRolesService.updateRole(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
      queryClient.invalidateQueries({
        queryKey: ["admin", "roles", "detail", variables.id],
      });
      toast.success("Đã cập nhật vai trò và làm mới quyền người dùng.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminRolesService.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
      toast.success("Đã xóa vai trò.");
    },
  });

  return {
    canView,
    catalog: catalogQuery.data ?? [],
    roles: rolesQuery.data ?? [],
    activeRoleId: effectiveRoleId,
    isLoadingRoles: rolesQuery.isLoading || catalogQuery.isLoading,
    isErrorRoles: rolesQuery.isError || catalogQuery.isError,
    roleDetail: roleDetailQuery.data,
    isLoadingDetail: roleDetailQuery.isLoading,
    createRole: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateRole: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteRole: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
