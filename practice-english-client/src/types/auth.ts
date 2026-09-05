export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  token: string;
}

export interface GoogleLoginDto {
  idToken: string;
}
