export type UserRole = 'student' | 'organizer';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
