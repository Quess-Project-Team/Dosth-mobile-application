import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type { User, UserRole } from '../types/auth';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/tokenStorage';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  requestOtp: (phoneNumber: string) => Promise<void>;
  login: (
    phoneNumber: string,
    otp: string,
    role: UserRole,
  ) => Promise<void>;
  logout: () => Promise<void>;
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

  // Restore the previous session when the app starts.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [accessToken, storedUser] = await Promise.all([
          tokenStorage.getAccessToken(),
          tokenStorage.getUser(),
        ]);

        if (accessToken && storedUser) {
          setUser(storedUser);
        }
      } catch (error) {
        console.error('Session restoration failed:', error);
        await tokenStorage.clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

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
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithPassword = async (
    username: string,
    password: string,
    role: UserRole,
  ): Promise<User> => {
    setIsLoading(true);

    try {
      // 1. Authenticate with backend API (pure network call; storage untouched)
      const response = await authService.loginWithPassword(
        username,
        password,
        role,
      );

      // 2. Persist tokens and user profile atomically
      // saveAuthSession cleans up partial keys if any write fails and rethrows if cleanup fails
      await tokenStorage.saveAuthSession(
        response.tokens.accessToken,
        response.tokens.refreshToken,
        response.user,
      );

      // 3. Only update React state after storage has fully succeeded
      setUser(response.user);
      return response.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await tokenStorage.clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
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
