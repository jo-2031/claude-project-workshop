import type { LoginDto, RegisterDto, AuthResponse, User, ApiResponse } from '@teamflow/types';
import client from './client';

export const authApi = {
  register: (dto: RegisterDto) =>
    client.post<ApiResponse<AuthResponse>>('/auth/register', dto).then((r) => r.data),

  login: (dto: LoginDto) =>
    client.post<ApiResponse<AuthResponse>>('/auth/login', dto).then((r) => r.data),

  logout: () =>
    client.post<ApiResponse<null>>('/auth/logout').then((r) => r.data),

  me: () =>
    client.get<ApiResponse<User>>('/auth/me').then((r) => r.data),
};
