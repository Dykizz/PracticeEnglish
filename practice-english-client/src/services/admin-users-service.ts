import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  AdminUserDetailDto,
  AdminUserListItemDto,
  AdminUserQueryParams,
  AssignUserRolesDto,
  CreateAdminUserDto,
  LockUserDto,
  UpdateAdminUserDto,
} from "@/types/account";

export const adminUsersService = {
  async getUsers(
    params: AdminUserQueryParams
  ): Promise<PagedResult<AdminUserListItemDto>> {
    const res = await apiClient.get<
      ApiResponse<PagedResult<AdminUserListItemDto>>
    >("/admin/users", { params });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải danh sách tài khoản.");
    }
    return res.data.data;
  },

  async getUserDetail(id: string): Promise<AdminUserDetailDto> {
    const res = await apiClient.get<ApiResponse<AdminUserDetailDto>>(
      `/admin/users/${id}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải chi tiết tài khoản.");
    }
    return res.data.data;
  },

  async createUser(payload: CreateAdminUserDto): Promise<AdminUserDetailDto> {
    const res = await apiClient.post<ApiResponse<AdminUserDetailDto>>(
      "/admin/users",
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tạo tài khoản.");
    }
    return res.data.data;
  },

  async updateUser(
    id: string,
    payload: UpdateAdminUserDto
  ): Promise<AdminUserDetailDto> {
    const res = await apiClient.patch<ApiResponse<AdminUserDetailDto>>(
      `/admin/users/${id}`,
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể cập nhật tài khoản.");
    }
    return res.data.data;
  },

  async assignRoles(
    id: string,
    payload: AssignUserRolesDto
  ): Promise<AdminUserDetailDto> {
    const res = await apiClient.put<ApiResponse<AdminUserDetailDto>>(
      `/admin/users/${id}/roles`,
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể cập nhật vai trò.");
    }
    return res.data.data;
  },

  async setLockStatus(
    id: string,
    payload: LockUserDto
  ): Promise<AdminUserDetailDto> {
    const res = await apiClient.patch<ApiResponse<AdminUserDetailDto>>(
      `/admin/users/${id}/lock`,
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể thay đổi trạng thái khóa.");
    }
    return res.data.data;
  },

  async revokeSession(id: string): Promise<void> {
    const res = await apiClient.post<ApiResponse>(
      `/admin/users/${id}/revoke-session`
    );
    if (!res.data.success) {
      throw new Error(res.data.message || "Không thể thu hồi phiên đăng nhập.");
    }
  },

  async deletePendingUser(id: string): Promise<void> {
    const res = await apiClient.delete<ApiResponse>(`/admin/users/${id}`);
    if (!res.data.success) {
      throw new Error(res.data.message || "Không thể xóa tài khoản.");
    }
  },
};
