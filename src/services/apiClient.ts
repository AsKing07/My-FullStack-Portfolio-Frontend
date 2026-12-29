import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth_store';
import { PaginationParams } from '@/types/api/ApiResponse';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Construit une query string à partir de PaginationParams.
 * Filtre les valeurs undefined/null.
 */
export function buildQueryParams(params?: PaginationParams): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 40000,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { token } = useAuthStore.getState();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    // Un 401 sur la connexion elle-même signifie "identifiants incorrects" : on laisse la page
    // de login afficher l'erreur au lieu de la recharger (ce qui masquait le message)
    const isAuthAttempt = originalRequest?.url?.includes('/auth/login') || originalRequest?.url?.includes('/auth/refresh');
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthAttempt) {
      originalRequest._retry = true;
      const { refreshToken, setToken, setRefreshToken, logout } = useAuthStore.getState();

      if (!refreshToken) {
        logout();
        if (typeof window !== 'undefined') window.location.href = '/dashboard/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise(function(resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
        .then((token: unknown) => {
          originalRequest.headers.Authorization = 'Bearer ' + (token as string);
          return apiClient(originalRequest);
        })
        .catch(err => Promise.reject(err));
      }

      isRefreshing = true;
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        // L'API renvoie { accessToken, refreshToken } : un nouveau refresh token à chaque
        // renouvellement, qu'on garde pour que la session dure tant qu'elle sert.
        const newToken: string | undefined = response.data.accessToken;
        if (!newToken) throw new Error('Réponse de renouvellement sans accessToken');
        setToken(newToken);
        if (response.data.refreshToken) setRefreshToken(response.data.refreshToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = 'Bearer ' + newToken;
        return apiClient(originalRequest);
      } catch (err) {
        processQueue(err, null);
        logout();
        if (typeof window !== 'undefined') window.location.href = '/dashboard/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;