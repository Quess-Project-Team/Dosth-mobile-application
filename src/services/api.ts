import axios, { create, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import { tokenStorage } from './tokenStorage';
import {
  BackendUserAuthResponse,
  mapBackendUserToFrontendUser,
} from '../types/auth';
import { parseApiError, getErrorMessage } from '../utils/apiError';
import { createRefreshTokenManager } from './refreshTokenManager';
import { createForbiddenHandler } from './forbiddenHandler';
import { platformAlert } from '../utils/platformAlert';
import { router } from 'expo-router';
import type { BackendUserSummaryResponse, User } from '../types/auth';

const API_BASE_URL =
  (Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_API_URL_WEB
    : process.env.EXPO_PUBLIC_API_URL_NATIVE) ||
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:8080/api/v1';

const api = create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Helper to identify public authentication endpoints that do not require an
 * Authorization header and must not trigger token refresh loops on 401.
 */
const isPublicAuthUrl = (url?: string): boolean => {
  if (!url) return false;
  return (
    url.includes('/auth/customer/login') ||
    url.includes('/auth/helper/login') ||
    url.includes('/auth/customer/register') ||
    url.includes('/auth/helper/register') ||
    url.includes('/auth/refresh') ||
    url.includes('/auth/logout') ||
    url.includes('/auth/otp/') ||
    url.includes('/payments/webhook')
  );
};

// ============================================================================
// Request Interceptor: Attach Access Token
// ============================================================================
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  (config as InternalAxiosRequestConfig & { _sessionGeneration?: number })._sessionGeneration =
    forbiddenHandler.getSessionGeneration();
  // Only attach token if not already explicitly provided and not a public auth endpoint
  if (!config.headers.Authorization && !isPublicAuthUrl(config.url)) {
    const accessToken = await tokenStorage.getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  }
  return config;
});

// ============================================================================
// Response Interceptor: Token Refresh Synchronization & Single Retry
// ============================================================================
const refreshManager = createRefreshTokenManager({
  executeRefreshRequest: async (storedRefreshToken) => {
    const refreshResponse = await axios.post<BackendUserAuthResponse>(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken: storedRefreshToken },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000,
      }
    );
    return refreshResponse.data;
  },
  tokenStorage: {
    getRefreshToken: () => tokenStorage.getRefreshToken(),
    saveTokens: (accessToken, refreshToken) =>
      tokenStorage.saveTokens(accessToken, refreshToken),
    saveUser: (user) => tokenStorage.saveUser(user),
    clearAuth: () => tokenStorage.clearTokens(),
  },
  parseError: parseApiError,
  mapUser: mapBackendUserToFrontendUser,
  onLongCooldownNotify: (message) => {
    platformAlert.warning('Session Refresh Paused', message);
  },
});

let authCallbacks: {
  onSessionCleared?: () => void;
  onUserUpdated?: (user: User) => void;
} = {};

export function registerAuthCallbacks(callbacks: {
  onSessionCleared?: () => void;
  onUserUpdated?: (user: User) => void;
}) {
  authCallbacks = callbacks;
}

const forbiddenHandler = createForbiddenHandler({
  parseError: parseApiError,
  fetchCurrentUser: async () => {
    const res = await api.get<BackendUserSummaryResponse>('/auth/me');
    return mapBackendUserToFrontendUser(res.data);
  },
  clearTokens: () => tokenStorage.clearTokens(),
  saveUser: (user) => tokenStorage.saveUser(user),
  invalidateRefreshSession: () => refreshManager.invalidateSession(),
  onSessionCleared: () => authCallbacks.onSessionCleared?.(),
  onUserUpdated: (user) => authCallbacks.onUserUpdated?.(user),
  navigate: (route) => {
    try {
      router.replace(route as any);
    } catch {
      // ignore navigation errors outside mounted router
    }
  },
  notify: (title, message) => platformAlert.warning(title, message),
});

export function invalidateRefreshSession() {
  refreshManager.invalidateSession();
  forbiddenHandler.resetForNewSession();
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    // Detect 401 responses on authenticated requests that have not been retried yet
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicAuthUrl(originalRequest.url)
    ) {
      // Mark as retried immediately so that any retry will never re-trigger refresh
      originalRequest._retry = true;

      return refreshManager
        .refreshAccessToken()
        .then((newAccessToken) => {
          if (!originalRequest.headers) {
            originalRequest.headers = {} as any;
          }
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        })
        .catch((refreshError) => {
          return Promise.reject(refreshError);
        });
    }

    // Handle HTTP 403 on protected endpoints
    if (
      error.response?.status === 403 &&
      originalRequest &&
      !isPublicAuthUrl(originalRequest.url)
    ) {
      await forbiddenHandler.handleForbiddenError(
        error,
        originalRequest.url,
        (originalRequest as InternalAxiosRequestConfig & { _sessionGeneration?: number })
          ._sessionGeneration
      );
      return Promise.reject(error);
    }

    // Handle HTTP 404 on targeted account endpoints
    if (
      error.response?.status === 404 &&
      originalRequest &&
      !isPublicAuthUrl(originalRequest.url)
    ) {
      await forbiddenHandler.handleNotFoundError(
        error,
        originalRequest.url,
        (originalRequest as InternalAxiosRequestConfig & { _sessionGeneration?: number })
          ._sessionGeneration
      );
      return Promise.reject(error);
    }

    // Handle HTTP 404 on targeted account endpoints
    if (
      error.response?.status === 404 &&
      originalRequest &&
      !isPublicAuthUrl(originalRequest.url)
    ) {
      await forbiddenHandler.handleNotFoundError(
        error,
        originalRequest.url,
        (originalRequest as InternalAxiosRequestConfig & { _sessionGeneration?: number })
          ._sessionGeneration
      );
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export { API_BASE_URL, isPublicAuthUrl, parseApiError, getErrorMessage };
export default api;
