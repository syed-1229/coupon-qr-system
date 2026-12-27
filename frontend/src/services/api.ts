import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('auth_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global response error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_admin');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    if (error.response?.status === 429) {
      toast.error('Too many requests. Please slow down.');
      return Promise.reject(error);
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    // Don't toast on verify calls (handled manually)
    if (!error.config?.url?.includes('/verify/') && !error.config?.url?.includes('/check/')) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default api;
