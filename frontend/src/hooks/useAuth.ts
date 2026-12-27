import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/authStore';
import { LoginCredentials } from '../types';

export function useLogin() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
    onSuccess: (data) => {
      setAuth(data.token, data.admin);
      toast.success(`Welcome back, ${data.admin.email}!`);
      navigate('/dashboard');
    },
    onError: () => {
      // Error is shown by axios interceptor
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();

  return () => {
    authService.logout();
    clearAuth();
    navigate('/login');
    toast.success('Logged out successfully');
  };
}

export function useCurrentAdmin() {
  return useAuthStore((state) => state.admin);
}

export function useIsAuthenticated() {
  return useAuthStore((state) => state.isAuthenticated);
}
