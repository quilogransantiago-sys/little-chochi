import { api } from './client';
import type { AuthResponse, Usuario } from '../types';

export const authApi = {
  register(nombre: string, email: string, password: string, confirmPassword: string) {
    return api.post<AuthResponse>(
      '/auth/register',
      { nombre, email, password, confirmPassword },
      false,
    );
  },

  login(email: string, password: string) {
    return api.post<AuthResponse>('/auth/login', { email, password }, false);
  },

  logout(refreshToken: string | null) {
    return api.post<{ ok: boolean; mensaje: string }>(
      '/auth/logout',
      { refreshToken },
      false,
    );
  },

  me() {
    return api.get<{ ok: boolean; usuario: Usuario }>('/auth/me');
  },

  social(token: string) {
    return api.post<AuthResponse>('/auth/social', { proveedor: 'google', token }, false);
  },

  forgotPassword(email: string) {
    return api.post<{ ok: boolean; mensaje: string; token?: string }>(
      '/auth/forgot-password',
      { email },
      false,
    );
  },

  resetPassword(token: string, password: string, confirmPassword: string) {
    return api.post<{ ok: boolean; mensaje: string }>(
      '/auth/reset-password',
      { token, password, confirmPassword },
      false,
    );
  },
};
