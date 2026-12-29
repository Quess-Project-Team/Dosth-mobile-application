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

let storageMutationQueue: Promise<void> = Promise.resolve();

function serializeStorageMutation<T>(fn: () => Promise<T>): Promise<T> {
  const next = storageMutationQueue.then(fn, fn);
  storageMutationQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export const tokenStorage = {
  saveTokens(
    accessToken: string,
    refreshToken: string
  ): Promise<void> {
    return serializeStorageMutation(async () => {
    // Preserve the previous token pair for rollback.
    const previousAccessToken = await storage.getItem(ACCESS_TOKEN_KEY);
    const previousRefreshToken = await storage.getItem(REFRESH_TOKEN_KEY);

    try {
      // Sequential writes prevent unfinished writes from racing with rollback.
      await storage.setItem(ACCESS_TOKEN_KEY, accessToken);
      await storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch {
      try {
        if (previousAccessToken !== null) {
          await storage.setItem(ACCESS_TOKEN_KEY, previousAccessToken);
        } else {
          await storage.removeItem(ACCESS_TOKEN_KEY);
        }

        if (previousRefreshToken !== null) {
          await storage.setItem(REFRESH_TOKEN_KEY, previousRefreshToken);
        } else {
          await storage.removeItem(REFRESH_TOKEN_KEY);
        }
      } catch {
        throw new Error(
          'Token storage failed and the previous tokens could not be fully restored.'
        );
      }

      throw new Error('Unable to save authentication tokens.');
    }
    });
  },

  /**
   * Saves the authenticated user and tokens using sequential writes.
   *
   * Individual SecureStore/sessionStorage writes are not transactional.
   * If saving fails, this method attempts to restore the prior session.
   */
  saveAuthSession(
    accessToken: string,
    refreshToken: string,
    user: User
  ): Promise<void> {
    return serializeStorageMutation(async () => {
    // Read the existing session before making any changes.
    const previousAccessToken = await storage.getItem(ACCESS_TOKEN_KEY);
    const previousRefreshToken = await storage.getItem(REFRESH_TOKEN_KEY);
    const previousUser = await storage.getItem(USER_KEY);

    try {
      await storage.setItem(ACCESS_TOKEN_KEY, accessToken);
      await storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      await storage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      try {
        if (previousAccessToken !== null) {
          await storage.setItem(ACCESS_TOKEN_KEY, previousAccessToken);
        } else {
          await storage.removeItem(ACCESS_TOKEN_KEY);
        }

        if (previousRefreshToken !== null) {
          await storage.setItem(REFRESH_TOKEN_KEY, previousRefreshToken);
        } else {
          await storage.removeItem(REFRESH_TOKEN_KEY);
        }

        if (previousUser !== null) {
          await storage.setItem(USER_KEY, previousUser);
        } else {
          await storage.removeItem(USER_KEY);
        }
      } catch {
        throw new Error(
          'Authentication storage failed and the previous session could not be fully restored.'
        );
      }

      throw new Error('Unable to save authentication session.');
    }
    });
  },

  async getAccessToken(): Promise<string | null> {
    return storage.getItem(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return storage.getItem(REFRESH_TOKEN_KEY);
  },

  async saveUser(user: User): Promise<void> {
    await storage.setItem(USER_KEY, JSON.stringify(user));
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

  clearTokens(): Promise<void> {
    return serializeStorageMutation(async () => {
    // Attempt every removal, even if one fails.
    const results = await Promise.allSettled([
      storage.removeItem(ACCESS_TOKEN_KEY),
      storage.removeItem(REFRESH_TOKEN_KEY),
      storage.removeItem(USER_KEY),
    ]);

    if (results.some((result) => result.status === 'rejected')) {
      throw new Error(
        'Unable to completely clear authentication credentials.'
      );
    }
    });
  },
};