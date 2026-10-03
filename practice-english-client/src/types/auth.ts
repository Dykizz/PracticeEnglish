export const Role = {
  Admin: "Admin",
  User: "User",
} as const;

export type RoleType = (typeof Role)[keyof typeof Role];

export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  token: string;
  roles?: RoleType[];
}

export interface GoogleLoginDto {
  idToken: string;
}
