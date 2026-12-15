export interface AccountRoleSummaryDto {
  id: string;
  name: string;
  displayName: string;
  hierarchyLevel: number;
}

export interface AccountProfileDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  dailyGoal: number;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
  hierarchyLevel: number;
  roles: AccountRoleSummaryDto[];
  permissions: string[];
}

export interface UpdateAccountProfileDto {
  fullName: string;
  dailyGoal: number;
}

export interface UserSessionDto {
  id: string;
  deviceName: string;
  browser?: string | null;
  operatingSystem?: string | null;
  ipAddress?: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export enum AdminUserStatusFilter {
  All = "All",
  Active = "Active",
  Locked = "Locked",
  PendingLink = "PendingLink",
}

export interface AdminUserQueryParams {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  roleId?: string;
  status?: AdminUserStatusFilter;
}

export interface AdminUserListItemDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  isActive: boolean;
  isOnline: boolean;
  isGoogleLinked: boolean;
  lockedReason?: string | null;
  lockedAt?: string | null;
  createdAt: string;
  lastLoginAt?: string | null;
  effectiveLevel: number;
  canManage: boolean;
  canDelete: boolean;
  roles: AccountRoleSummaryDto[];
}

export interface AdminUserStudyStatsDto {
  totalStudyDays: number;
  totalCardsReviewed: number;
  createdDecksCount: number;
  toeicSessionsCount: number;
}

export interface AdminUserDetailDto extends AdminUserListItemDto {
  dailyGoal: number;
  lockedById?: string | null;
  lockedByName?: string | null;
  studyStats: AdminUserStudyStatsDto;
}

export interface CreateAdminUserDto {
  email: string;
  fullName: string;
  roleIds: string[];
}

export interface UpdateAdminUserDto {
  fullName: string;
  dailyGoal: number;
}

export interface AssignUserRolesDto {
  roleIds: string[];
}

export interface LockUserDto {
  isActive: boolean;
  reason?: string;
}

export interface PermissionDto {
  code: string;
  module: string;
  name: string;
  description?: string | null;
  displayOrder: number;
}

export interface PermissionGroupDto {
  module: string;
  permissions: PermissionDto[];
}

export interface AdminRoleListItemDto {
  id: string;
  name: string;
  displayName: string;
  description?: string | null;
  hierarchyLevel: number;
  isSystem: boolean;
  userCount: number;
  permissionCount: number;
  canEdit: boolean;
  canDelete: boolean;
  createdAt: string;
}

export interface AdminRoleDetailDto extends AdminRoleListItemDto {
  permissionCodes: string[];
}

export interface CreateRoleDto {
  name: string;
  displayName: string;
  description?: string;
  hierarchyLevel: number;
  permissionCodes: string[];
  cloneFromRoleId?: string;
}

export interface UpdateRoleDto {
  displayName: string;
  description?: string;
  hierarchyLevel: number;
  permissionCodes: string[];
}
