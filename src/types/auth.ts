export type UserRole = 'CUSTOMER' | 'HELPER';

export interface User {
  id: string;
  phoneNumber: string;
  role: UserRole;
  name?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}