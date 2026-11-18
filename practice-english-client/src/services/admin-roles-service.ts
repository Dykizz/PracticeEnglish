import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import {
  AdminRoleDetailDto,
  AdminRoleListItemDto,
  CreateRoleDto,
  PermissionGroupDto,
  UpdateRoleDto,
} from "@/types/account";

export const adminRolesService = {
  async getPermissionCatalog(): Promise<PermissionGroupDto[]> {
    const res = await apiClient.get<ApiResponse<PermissionGroupDto[]>>(
      "/admin/roles/permissions"
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải danh mục quyền hạn.");
    }
    return res.data.data;
  },

  async getRoles(): Promise<AdminRoleListItemDto[]> {
    const res = await apiClient.get<ApiResponse<AdminRoleListItemDto[]>>(
      "/admin/roles"
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải danh sách vai trò.");
    }
    return res.data.data;
  },

  async getRoleDetail(id: string): Promise<AdminRoleDetailDto> {
    const res = await apiClient.get<ApiResponse<AdminRoleDetailDto>>(
      `/admin/roles/${id}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải chi tiết vai trò.");
    }
    return res.data.data;
  },

  async createRole(payload: CreateRoleDto): Promise<AdminRoleDetailDto> {
    const res = await apiClient.post<ApiResponse<AdminRoleDetailDto>>(
      "/admin/roles",
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tạo vai trò mới.");
    }
    return res.data.data;
  },

  async updateRole(
    id: string,
    payload: UpdateRoleDto
  ): Promise<AdminRoleDetailDto> {
    const res = await apiClient.put<ApiResponse<AdminRoleDetailDto>>(
      `/admin/roles/${id}`,
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể cập nhật vai trò.");
    }
    return res.data.data;
  },

  async deleteRole(id: string): Promise<void> {
    const res = await apiClient.delete<ApiResponse>(`/admin/roles/${id}`);
    if (!res.data.success) {
      throw new Error(res.data.message || "Không thể xóa vai trò.");
    }
  },
};
