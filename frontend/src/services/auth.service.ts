import api from './api';
import { AuthResponse, LoginCredentials, Admin, DashboardStats } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await api.post<{ data: AuthResponse }>('/admin/login', credentials);
    return data.data!;
  },

  async getProfile(): Promise<Admin> {
    const { data } = await api.get<{ data: Admin }>('/admin/profile');
    return data.data!;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const { data } = await api.get<{ data: DashboardStats }>('/admin/dashboard/stats');
    return data.data!;
  },

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_admin');
  },
};
