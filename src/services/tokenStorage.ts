
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import type { User } from '../types/auth';

const ACCESS_TOKEN_KEY = 'dosth_access_token';
const REFRESH_TOKEN_KEY = 'dosth_refresh_token';
const USER_KEY = 'dosth_user';

/**
 * Storage adapter for the current development flow.
 *
 * Android / iOS: Expo SecureStore
 * Web: Browser sessionStorage (development only)
 */

const storage = {
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(key, value);
      }
      return;
    }

    await SecureStore.setItemAsync(key, value);
  },

  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') {
        return null;
      }

      return window.sessionStorage.getItem(key);
    }

    return SecureStore.getItemAsync(key);
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(key);
      }
      return;
    }

    await SecureStore.deleteItemAsync(key);
  },
};

export const tokenStorage = {
  async saveTokens(
    accessToken: string,
    refreshToken: string
  ): Promise<void> {
    await Promise.all([
      storage.setItem(ACCESS_TOKEN_KEY, accessToken),
      storage.setItem(REFRESH_TOKEN_KEY, refreshToken),
    ]);
  },

  async getAccessToken(): Promise<string | null> {
    return storage.getItem(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return storage.getItem(REFRESH_TOKEN_KEY);
  },

  async saveUser(user: User): Promise<void> {
    await storage.setItem(
      USER_KEY,
      JSON.stringify(user)
    );
  },

  async getUser(): Promise<User | null> {
    const storedUser = await storage.getItem(USER_KEY);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as User;
    } catch {
      return null;
    }
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      storage.removeItem(ACCESS_TOKEN_KEY),
      storage.removeItem(REFRESH_TOKEN_KEY),
      storage.removeItem(USER_KEY),
    ]);
  },
};
