import axios, { AxiosError, InternalAxiosRequestConfig, isAxiosError } from 'axios';
import { tokenStorage } from './tokenStorage';
import {
  BackendUserAuthResponse,
  mapBackendUserToFrontendUser,
} from '../types/auth';
import { parseApiError, getErrorMessage } from '../utils/apiError';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

const api = axios.create({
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
let refreshPromise: Promise<string> | null = null;
let authExpiredHandler: (() => void) | null = null;

export function registerAuthExpiredHandler(handler: () => void): () => void {
  authExpiredHandler = handler;
  return () => {
    if (authExpiredHandler === handler) authExpiredHandler = null;
  };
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

      // Synchronously initiate shared refresh promise if not already in flight
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            const storedRefreshToken = await tokenStorage.getRefreshToken();

            // If no refresh token exists, the saved session cannot be renewed.
            if (!storedRefreshToken || !storedRefreshToken.trim()) {
              throw error;
            }

            // Execute refresh using un-intercepted axios call
            const refreshResponse = await axios.post<BackendUserAuthResponse>(
              `${API_BASE_URL}/auth/refresh`,
              { refreshToken: storedRefreshToken },
              {
                headers: { 'Content-Type': 'application/json' },
                timeout: 10000,
              }
            );

            const {
              accessToken: newAccessToken,
              refreshToken: newRefreshToken,
              user,
            } = refreshResponse.data;

            if (!newAccessToken || !newRefreshToken) {
              throw new Error('Refresh response is missing rotated tokens');
            }

            // Persist rotated token pair
            await tokenStorage.saveTokens(
              newAccessToken,
              newRefreshToken || storedRefreshToken
            );

            // Update stored user summary if returned
            if (user) {
              await tokenStorage.saveUser(mapBackendUserToFrontendUser(user));
            }

            return newAccessToken;
          } catch (refreshError) {
            const refreshStatus = isAxiosError(refreshError)
              ? refreshError.response?.status
              : undefined;
            const refreshTokenUnavailable = !await tokenStorage.getRefreshToken();
            const sessionExpired = refreshTokenUnavailable || refreshStatus === 401;
            if (sessionExpired) {
              await tokenStorage.clearTokens().catch(() => undefined);
              authExpiredHandler?.();
            }
            // Network failures and server errors retain the stored session for retry.
            throw refreshError;
          } finally {
            // Reset shared promise so subsequent genuine 401s can start a new refresh
            refreshPromise = null;
          }
        })();
      }

      // Every waiting request (both initiator and concurrent 401s) awaits the shared promise
      return refreshPromise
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

    return Promise.reject(error);
  }
);

export { API_BASE_URL, isPublicAuthUrl, parseApiError, getErrorMessage };
export default api;
