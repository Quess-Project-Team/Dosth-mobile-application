import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { router } from 'expo-router';

import type { User, UserRole } from '../types/auth';
import { authService } from '../services/authService';
import { invalidateRefreshSession, registerAuthCallbacks } from '../services/api';
import { tokenStorage } from '../services/tokenStorage';
import { parseApiError } from '../utils/apiError';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isNetworkOffline: boolean;
  restoreSession: () => Promise<void>;
  requestOtp: (phoneNumber: string) => Promise<void>;
  login: (
    phoneNumber: string,
    otp: string,
    role: UserRole,
  ) => Promise<void>;
  logout: () => Promise<{ backendRevoked: boolean }>;
  loginWithPassword: (
    username: string,
    password: string,
    role: UserRole,
  ) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNetworkOffline, setIsNetworkOffline] = useState(false);

  // Monotonically increasing sequence to guard against in-flight race conditions
  const sessionSequenceRef = useRef(0);

  /**
   * Verifies stored authentication against GET /api/v1/auth/me on app cold-start.
   * If tokens are invalid or expired, clears them.
   * If network is temporarily offline, retains credentials without granting unverified access.
   */
  const restoreSession = useCallback(async () => {
    const currentSeq = ++sessionSequenceRef.current;

    try {
      const [accessToken, refreshToken] = await Promise.all([
        tokenStorage.getAccessToken(),
        tokenStorage.getRefreshToken(),
      ]);

      // Missing or incomplete session credentials
      if (!accessToken || !refreshToken) {
        try {
          await tokenStorage.clearTokens();
        } catch {
          // ignore cleanup failures
        }
        if (currentSeq === sessionSequenceRef.current) {
          setUser(null);
          setIsNetworkOffline(false);
        }
        return;
      }

      // Verify the session against the backend /auth/me endpoint
      try {
        const verifiedUser = await authService.getCurrentUser();

        if (currentSeq !== sessionSequenceRef.current) return;

        // Persist verified user profile update
        await tokenStorage.saveUser(verifiedUser);
        setUser(verifiedUser);
        setIsNetworkOffline(false);
      } catch (verifyError) {
        if (currentSeq !== sessionSequenceRef.current) return;

        const parsed = parseApiError(verifyError);

        if (parsed.isNetworkError || parsed.isTimeout) {
          // Network is temporarily unreachable; retain stored credentials but deny unverified access
          console.warn('Network offline during session restoration; credentials preserved.');
          setUser(null);
          setIsNetworkOffline(true);
        } else if (
          parsed.isAuthError ||
          parsed.status === 401 ||
          (parsed.status === 403 &&
            (parsed.code === 'FORBIDDEN' || parsed.code === 'ACCOUNT_NOT_ACTIVE'))
        ) {
          // Definitively invalid, expired, revoked, or forbidden credentials
          console.warn('Stored session invalid or revoked; clearing credentials.');
          try {
            await tokenStorage.clearTokens();
          } catch {
            // ignore cleanup failures
          }
          setUser(null);
          setIsNetworkOffline(false);
        } else {
          // For other unexpected failures (500 server error, gateway error),
          // avoid automatically treating every error as revoked credentials!
          // Retain stored credentials, deny unverified access, and let user retry.
          console.warn('Unexpected error during session restoration; credentials preserved:', parsed.userMessage);
          setUser(null);
          setIsNetworkOffline(true);
        }
      }
    } catch (unexpectedError) {
      if (currentSeq === sessionSequenceRef.current) {
        console.error('Unexpected error during session restoration:', unexpectedError);
        // Avoid purging valid tokens on an unexpected JS/storage error
        setUser(null);
        setIsNetworkOffline(true);
      }
    } finally {
      if (currentSeq === sessionSequenceRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    registerAuthCallbacks({
      onSessionCleared: () => {
        setUser(null);
        setIsNetworkOffline(false);
      },
      onUserUpdated: (updatedUser) => {
        setUser(updatedUser);
        setIsNetworkOffline(false);
      },
    });
    return () => registerAuthCallbacks({});
  }, []);

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) {
        return restoreSession();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [restoreSession]);

  const requestOtp = async (phoneNumber: string) => {
    await authService.requestOtp(phoneNumber);
  };

  const login = async (
    phoneNumber: string,
    otp: string,
    role: UserRole,
  ) => {
    setIsLoading(true);

    try {
      const response = await authService.verifyOtp(phoneNumber, otp, role);

      await tokenStorage.saveAuthSession(
        response.tokens.accessToken,
        response.tokens.refreshToken,
        response.user,
      );

      setUser(response.user);
      setIsNetworkOffline(false);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithPassword = async (
    username: string,
    password: string,
    role: UserRole,
  ): Promise<User> => {
    const currentSeq = ++sessionSequenceRef.current;
    setIsLoading(true);

    try {
      // 1. Authenticate with backend API (pure network call; storage untouched)
      const response = await authService.loginWithPassword(
        username,
        password,
        role,
      );

      if (currentSeq !== sessionSequenceRef.current) {
        throw new Error('Login cancelled by subsequent user action');
      }

      // 2. Invalidate any in-flight refresh from a previous session, then persist tokens atomically
      invalidateRefreshSession();
      // saveAuthSession cleans up partial keys if any write fails and rethrows if cleanup fails
      await tokenStorage.saveAuthSession(
        response.tokens.accessToken,
        response.tokens.refreshToken,
        response.user,
      );

      // Guard: if logout or another action occurred while saving, immediately revoke stored tokens!
      if (currentSeq !== sessionSequenceRef.current) {
        try {
          await tokenStorage.clearTokens();
        } catch { }
        throw new Error('Login cancelled by subsequent user action');
      }

      // 3. Only update React state after storage has fully succeeded
      if (currentSeq === sessionSequenceRef.current) {
        setUser(response.user);
        setIsNetworkOffline(false);
      }

      return response.user;
    } finally {
      if (currentSeq === sessionSequenceRef.current) {
        setIsLoading(false);
      }
    }
  };

  const logout = async (): Promise<{ backendRevoked: boolean }> => {
    const currentSeq = ++sessionSequenceRef.current;
    invalidateRefreshSession();
    let backendRevoked = false;
    let storageCleanupError: unknown = null;

    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (refreshToken) {
        try {
          await authService.logout(refreshToken);
          backendRevoked = true;
        } catch (backendError) {
          console.warn('Backend logout failed or unreachable:', backendError);
          backendRevoked = false;
        }
      }
    } finally {
      // Secure local storage cleanup is always performed
      try {
        await tokenStorage.clearTokens();
      } catch (storageError) {
        storageCleanupError = storageError;
        console.warn('Failed to clear stored tokens completely:', storageError);
      }

      if (currentSeq === sessionSequenceRef.current) {
        setUser(null);
        setIsNetworkOffline(false);
      }

      // Navigate to welcome screen and reset navigation history to prevent back navigation
      try {
        router.replace('/(auth)/welcome');
      } catch (routerError) {
        console.warn('Navigation during logout failed:', routerError);
      }

      // Do not silently report secure local cleanup as successful if token deletion fails
      if (storageCleanupError) {
        throw storageCleanupError instanceof Error
          ? storageCleanupError
          : new Error('Unable to completely clear authentication credentials.');
      }
    }

    return { backendRevoked };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isNetworkOffline,
        restoreSession,
        requestOtp,
        login,
        loginWithPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
