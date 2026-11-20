import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseApiError } from '../src/utils/apiError.ts';
import {
  mapBackendUserToFrontendUser,
} from '../src/types/auth.ts';

describe('Stage 6 - DTO Mapping for GET /auth/me & POST /auth/logout', () => {
  it('maps backend UserSummaryResponse from GET /auth/me to frontend User for CUSTOMER', () => {
    const backendMeResponse = {
      userId: 1001,
      username: 'alice_customer',
      role: 'CUSTOMER',
      name: 'Alice Smith',
      phone: '+919876543210',
      email: 'alice.smith@example.com',
      approvalStatus: null,
    };

    const user = mapBackendUserToFrontendUser(backendMeResponse);

    assert.strictEqual(user.id, '1001');
    assert.strictEqual(user.userId, 1001);
    assert.strictEqual(user.username, 'alice_customer');
    assert.strictEqual(user.role, 'CUSTOMER');
    assert.strictEqual(user.name, 'Alice Smith');
    assert.strictEqual(user.phone, '+919876543210');
    assert.strictEqual(user.phoneNumber, '+919876543210');
    assert.strictEqual(user.email, 'alice.smith@example.com');
    assert.strictEqual(user.approvalStatus, undefined);
  });

  it('maps backend UserSummaryResponse from GET /auth/me to frontend User for HELPER with approvalStatus', () => {
    const backendMeResponse = {
      userId: 2002,
      username: 'bob_helper',
      role: 'HELPER',
      name: 'Bob Helper',
      phone: '+919876543211',
      email: null,
      approvalStatus: 'PENDING_APPROVAL',
    };

    const user = mapBackendUserToFrontendUser(backendMeResponse);

    assert.strictEqual(user.id, '2002');
    assert.strictEqual(user.userId, 2002);
    assert.strictEqual(user.username, 'bob_helper');
    assert.strictEqual(user.role, 'HELPER');
    assert.strictEqual(user.name, 'Bob Helper');
    assert.strictEqual(user.phone, '+919876543211');
    assert.strictEqual(user.email, undefined);
    assert.strictEqual(user.approvalStatus, 'PENDING_APPROVAL');
  });

  it('constructs correct payload for POST /auth/logout', () => {
    const refreshToken = 'sample-refresh-token-xyz';
    const payload = { refreshToken };

    assert.strictEqual(payload.refreshToken, 'sample-refresh-token-xyz');
    assert.strictEqual(Object.keys(payload).length, 1);
  });
});

describe('Stage 6 - Cold-Start Session Restoration Logic', () => {
  const createMockEnvironment = () => {
    const env = {
      storedAccess: 'valid-access-token',
      storedRefresh: 'valid-refresh-token',
      storedUser: { id: 'cached-user-1', name: 'Cached User' },
      currentUser: null,
      isLoading: true,
      isNetworkOffline: false,
    };

    const mockTokenStorage = {
      async getAccessToken() {
        return env.storedAccess;
      },
      async getRefreshToken() {
        return env.storedRefresh;
      },
      async saveUser(u) {
        env.storedUser = u;
      },
      async getUser() {
        return env.storedUser;
      },
      async clearTokens() {
        env.storedAccess = null;
        env.storedRefresh = null;
        env.storedUser = null;
      },
    };

    return {
      getStoredAccess: () => env.storedAccess,
      setStoredAccess: (token) => { env.storedAccess = token; },
      getStoredRefresh: () => env.storedRefresh,
      setStoredRefresh: (token) => { env.storedRefresh = token; },
      getStoredUser: () => env.storedUser,
      getCurrentUser: () => env.currentUser,
      setCurrentUser: (u) => { env.currentUser = u; },
      getIsLoading: () => env.isLoading,
      getIsNetworkOffline: () => env.isNetworkOffline,
      setIsNetworkOffline: (val) => { env.isNetworkOffline = val; },
      get isNetworkOffline() { return env.isNetworkOffline; },
      set isNetworkOffline(val) { env.isNetworkOffline = val; },
      mockTokenStorage,
    };
  };

  const createRestoreSessionRunner = (env, mockAuthService) => {
    let sessionSequence = 0;

    return async () => {
      const currentSeq = ++sessionSequence;
      let isLoading = true;

      try {
        const [accessToken, refreshToken] = await Promise.all([
          env.mockTokenStorage.getAccessToken(),
          env.mockTokenStorage.getRefreshToken(),
        ]);

        if (!accessToken || !refreshToken) {
          try {
            await env.mockTokenStorage.clearTokens();
          } catch {}
          if (currentSeq === sessionSequence) {
            env.setCurrentUser(null);
            env.isNetworkOffline = false;
          }
          return;
        }

        try {
          const verifiedUser = await mockAuthService.getCurrentUser();

          if (currentSeq !== sessionSequence) return;

          await env.mockTokenStorage.saveUser(verifiedUser);
          env.setCurrentUser(verifiedUser);
          env.isNetworkOffline = false;
        } catch (verifyError) {
          if (currentSeq !== sessionSequence) return;

          const parsed = parseApiError(verifyError);

          if (parsed.isNetworkError || parsed.isTimeout) {
            env.setCurrentUser(null);
            env.isNetworkOffline = true;
          } else if (parsed.isAuthError || parsed.isForbidden || parsed.status === 401 || parsed.status === 403) {
            try {
              await env.mockTokenStorage.clearTokens();
            } catch {}
            env.setCurrentUser(null);
            env.isNetworkOffline = false;
          } else {
            // Unexpected server or gateway error: retain credentials, deny unverified access
            env.setCurrentUser(null);
            env.isNetworkOffline = true;
          }
        }
      } catch (err) {
        if (currentSeq === sessionSequence) {
          env.setCurrentUser(null);
          env.isNetworkOffline = true;
        }
      } finally {
        if (currentSeq === sessionSequence) {
          isLoading = false;
        }
      }
    };
  };

  it('restores valid Customer session by verifying against /auth/me', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        return {
          id: '1001',
          userId: 1001,
          username: 'alice_customer',
          role: 'CUSTOMER',
          name: 'Alice Smith',
          phoneNumber: '+919876543210',
        };
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser()?.id, '1001');
    assert.strictEqual(env.getCurrentUser()?.role, 'CUSTOMER');
    assert.strictEqual(env.isNetworkOffline, false);
    assert.strictEqual(env.getStoredAccess(), 'valid-access-token');
    assert.strictEqual(env.getStoredRefresh(), 'valid-refresh-token');
  });

  it('restores valid approved Helper session', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        return {
          id: '2001',
          userId: 2001,
          username: 'bob_helper',
          role: 'HELPER',
          name: 'Bob Helper',
          phoneNumber: '+919876543211',
          approvalStatus: 'APPROVED',
        };
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser()?.id, '2001');
    assert.strictEqual(env.getCurrentUser()?.role, 'HELPER');
    assert.strictEqual(env.getCurrentUser()?.approvalStatus, 'APPROVED');
    assert.strictEqual(env.isNetworkOffline, false);
  });

  it('clears storage and sets user = null when accessToken is missing', async () => {
    const env = createMockEnvironment();
    env.setStoredAccess(null); // Missing access token

    const mockAuthService = {
      async getCurrentUser() {
        throw new Error('Should not be called');
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser(), null);
    assert.strictEqual(env.getStoredAccess(), null);
    assert.strictEqual(env.getStoredRefresh(), null);
    assert.strictEqual(env.getStoredUser(), null);
  });

  it('clears storage and sets user = null when refreshToken is missing', async () => {
    const env = createMockEnvironment();
    env.setStoredRefresh(null); // Missing refresh token

    const mockAuthService = {
      async getCurrentUser() {
        throw new Error('Should not be called');
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser(), null);
    assert.strictEqual(env.getStoredAccess(), null);
    assert.strictEqual(env.getStoredRefresh(), null);
    assert.strictEqual(env.getStoredUser(), null);
  });

  it('purges storage on definitive 401 unauthorized (revoked credentials)', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        const error = new Error('Request failed with status code 401');
        error.isAxiosError = true;
        error.response = {
          status: 401,
          data: {
            status: 401,
            errorCode: 'INVALID_CREDENTIALS',
            message: 'Full authentication is required to access this resource',
          },
        };
        throw error;
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser(), null);
    assert.strictEqual(env.isNetworkOffline, false);
    assert.strictEqual(env.getStoredAccess(), null);
    assert.strictEqual(env.getStoredRefresh(), null);
    assert.strictEqual(env.getStoredUser(), null);
  });

  it('purges storage on definitive 403 forbidden', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        const error = new Error('Request failed with status code 403');
        error.isAxiosError = true;
        error.response = {
          status: 403,
          data: {
            status: 403,
            errorCode: 'ACCESS_DENIED',
            message: 'Access is denied',
          },
        };
        throw error;
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser(), null);
    assert.strictEqual(env.isNetworkOffline, false);
    assert.strictEqual(env.getStoredAccess(), null);
    assert.strictEqual(env.getStoredRefresh(), null);
  });

  it('retains stored credentials when network is offline, denying unverified access', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        const error = new Error('Network Error');
        error.isAxiosError = true;
        // No error.response implies network error
        throw error;
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    // Denies unverified access
    assert.strictEqual(env.getCurrentUser(), null);
    // Flags network offline
    assert.strictEqual(env.isNetworkOffline, true);
    // Retains credentials in storage
    assert.strictEqual(env.getStoredAccess(), 'valid-access-token');
    assert.strictEqual(env.getStoredRefresh(), 'valid-refresh-token');
    assert.notStrictEqual(env.getStoredUser(), null);
  });

  it('retains stored credentials on request timeout, denying unverified access', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        const error = new Error('timeout of 10000ms exceeded');
        error.code = 'ECONNABORTED';
        throw error;
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    assert.strictEqual(env.getCurrentUser(), null);
    assert.strictEqual(env.isNetworkOffline, true);
    assert.strictEqual(env.getStoredAccess(), 'valid-access-token');
    assert.strictEqual(env.getStoredRefresh(), 'valid-refresh-token');
  });

  it('retains stored credentials on unexpected 500 server error, denying unverified access and allowing retry', async () => {
    const env = createMockEnvironment();
    const mockAuthService = {
      async getCurrentUser() {
        const error = new Error('Request failed with status code 500');
        error.isAxiosError = true;
        error.response = {
          status: 500,
          data: {
            status: 500,
            message: 'Database connection failed',
          },
        };
        throw error;
      },
    };

    const restoreSession = createRestoreSessionRunner(env, mockAuthService);
    await restoreSession();

    // Denies unverified access
    assert.strictEqual(env.getCurrentUser(), null);
    // Flags network offline / retryable
    assert.strictEqual(env.isNetworkOffline, true);
    // Does NOT wipe tokens
    assert.strictEqual(env.getStoredAccess(), 'valid-access-token');
    assert.strictEqual(env.getStoredRefresh(), 'valid-refresh-token');
  });

  it('prevents race conditions: slow restoreSession does not overwrite newer login state', async () => {
    const env = createMockEnvironment();

    let sessionSequence = 0;
    let slowRestoreResolve;
    const slowRestorePromise = new Promise((resolve) => {
      slowRestoreResolve = resolve;
    });

    const mockAuthService = {
      async getCurrentUser() {
        await slowRestorePromise;
        return {
          id: 'old-1001',
          name: 'Old Alice',
          role: 'CUSTOMER',
        };
      },
    };

    // 1. Start restoreSession (seq 1)
    const restoreSessionAsync = async () => {
      const currentSeq = ++sessionSequence;
      const verifiedUser = await mockAuthService.getCurrentUser();
      if (currentSeq !== sessionSequence) {
        return; // Stale, ignore!
      }
      env.setCurrentUser(verifiedUser);
    };

    const restoreTask = restoreSessionAsync();

    // 2. User immediately logs in as Bob (seq 2)
    const loginUser = async (user) => {
      ++sessionSequence;
      env.setCurrentUser(user);
    };

    await loginUser({ id: 'new-2002', name: 'Bob Helper', role: 'HELPER' });
    assert.strictEqual(env.getCurrentUser()?.id, 'new-2002');

    // 3. The slow restoreSession finishes now
    slowRestoreResolve();
    await restoreTask;

    // Bob Helper is preserved; Old Alice from stale restoreSession was discarded
    assert.strictEqual(env.getCurrentUser()?.id, 'new-2002');
    assert.strictEqual(env.getCurrentUser()?.name, 'Bob Helper');
  });
});

describe('Stage 6 - Backend Logout Flow & Cleanup', () => {
  it('calls POST /auth/logout with refreshToken, purges storage, sets user to null, and navigates', async () => {
    let backendLogoutCalledWith = null;
    let storagePurged = false;
    let replacedRoute = null;

    const mockAuthService = {
      async logout(refreshToken) {
        backendLogoutCalledWith = refreshToken;
      },
    };

    const mockTokenStorage = {
      async getRefreshToken() {
        return 'valid-refresh-jwt';
      },
      async clearTokens() {
        storagePurged = true;
      },
    };

    const mockRouter = {
      replace(route) {
        replacedRoute = route;
      },
    };

    let currentUser = { id: '1001', name: 'Alice' };

    const logout = async () => {
      let backendRevoked = false;
      try {
        const refreshToken = await mockTokenStorage.getRefreshToken();
        if (refreshToken) {
          try {
            await mockAuthService.logout(refreshToken);
            backendRevoked = true;
          } catch (err) {
            backendRevoked = false;
          }
        }
      } finally {
        await mockTokenStorage.clearTokens();
        currentUser = null;
        mockRouter.replace('/(auth)/welcome');
      }
      return { backendRevoked };
    };

    const result = await logout();

    assert.strictEqual(result.backendRevoked, true);
    assert.strictEqual(backendLogoutCalledWith, 'valid-refresh-jwt');
    assert.strictEqual(storagePurged, true);
    assert.strictEqual(currentUser, null);
    assert.strictEqual(replacedRoute, '/(auth)/welcome');
  });

  it('performs local cleanup and navigation even when backend logout fails with 500 or offline', async () => {
    let storagePurged = false;
    let replacedRoute = null;

    const mockAuthService = {
      async logout() {
        const error = new Error('Internal Server Error');
        error.response = { status: 500, data: { message: 'Failed to revoke token' } };
        throw error;
      },
    };

    const mockTokenStorage = {
      async getRefreshToken() {
        return 'valid-refresh-jwt';
      },
      async clearTokens() {
        storagePurged = true;
      },
    };

    const mockRouter = {
      replace(route) {
        replacedRoute = route;
      },
    };

    let currentUser = { id: '1001', name: 'Alice' };

    const logout = async () => {
      let backendRevoked = false;
      try {
        const refreshToken = await mockTokenStorage.getRefreshToken();
        if (refreshToken) {
          try {
            await mockAuthService.logout(refreshToken);
            backendRevoked = true;
          } catch (err) {
            backendRevoked = false;
          }
        }
      } finally {
        await mockTokenStorage.clearTokens();
        currentUser = null;
        mockRouter.replace('/(auth)/welcome');
      }
      return { backendRevoked };
    };

    const result = await logout();

    assert.strictEqual(result.backendRevoked, false);
    assert.strictEqual(storagePurged, true);
    assert.strictEqual(currentUser, null);
    assert.strictEqual(replacedRoute, '/(auth)/welcome');
  });

  it('handles logout gracefully when no refresh token is stored', async () => {
    let backendCalled = false;
    let storagePurged = false;
    let replacedRoute = null;

    const mockAuthService = {
      async logout() {
        backendCalled = true;
      },
    };

    const mockTokenStorage = {
      async getRefreshToken() {
        return null; // No token stored
      },
      async clearTokens() {
        storagePurged = true;
      },
    };

    const mockRouter = {
      replace(route) {
        replacedRoute = route;
      },
    };

    let currentUser = { id: '1001', name: 'Alice' };

    const logout = async () => {
      let backendRevoked = false;
      try {
        const refreshToken = await mockTokenStorage.getRefreshToken();
        if (refreshToken) {
          try {
            await mockAuthService.logout(refreshToken);
            backendRevoked = true;
          } catch {
            backendRevoked = false;
          }
        }
      } finally {
        await mockTokenStorage.clearTokens();
        currentUser = null;
        mockRouter.replace('/(auth)/welcome');
      }
      return { backendRevoked };
    };

    const result = await logout();

    assert.strictEqual(result.backendRevoked, false);
    assert.strictEqual(backendCalled, false);
    assert.strictEqual(storagePurged, true);
    assert.strictEqual(currentUser, null);
    assert.strictEqual(replacedRoute, '/(auth)/welcome');
  });

  it('prevents stale in-flight requests from restoring user state after logout', async () => {
    let sessionSequence = 0;
    let currentUser = { id: '1001', name: 'Alice' };

    let slowRequestResolve;
    const slowRequestPromise = new Promise((resolve) => {
      slowRequestResolve = resolve;
    });

    // Stale operation (e.g. background session check or profile fetch)
    const runBackgroundFetch = async () => {
      const currentSeq = ++sessionSequence;
      await slowRequestPromise;
      if (currentSeq !== sessionSequence) {
        return; // Stale, ignore!
      }
      currentUser = { id: '1001', name: 'Alice Refreshed' };
    };

    const fetchTask = runBackgroundFetch();

    // User logs out
    const logout = async () => {
      const currentSeq = ++sessionSequence;
      currentUser = null;
    };

    await logout();
    assert.strictEqual(currentUser, null);

    // Stale operation finishes
    slowRequestResolve();
    await fetchTask;

    // currentUser remains null!
    assert.strictEqual(currentUser, null);
  });

  it('throws error when token deletion fails during logout, not reporting local cleanup as successful', async () => {
    const mockAuthService = {
      async logout() {},
    };

    const mockTokenStorage = {
      async getRefreshToken() {
        return 'valid-refresh-jwt';
      },
      async clearTokens() {
        throw new Error('Keychain access denied');
      },
    };

    const mockRouter = {
      replace() {},
    };

    let currentUser = { id: '1001', name: 'Alice' };

    const logout = async () => {
      let storageCleanupError = null;
      try {
        const refreshToken = await mockTokenStorage.getRefreshToken();
        if (refreshToken) {
          try {
            await mockAuthService.logout(refreshToken);
          } catch {}
        }
      } finally {
        try {
          await mockTokenStorage.clearTokens();
        } catch (err) {
          storageCleanupError = err;
        }
        currentUser = null;
        mockRouter.replace('/(auth)/welcome');
        if (storageCleanupError) {
          throw storageCleanupError;
        }
      }
    };

    await assert.rejects(
      async () => {
        await logout();
      },
      /Keychain access denied/
    );

    // React state was still cleared to prevent unauthorized actions in memory
    assert.strictEqual(currentUser, null);
  });

  it('ensures an old in-flight login request cannot restore tokens after logout', async () => {
    let sessionSequence = 0;
    let storedTokens = null;
    let currentUser = null;

    let slowLoginResolve;
    const slowLoginPromise = new Promise((resolve) => {
      slowLoginResolve = resolve;
    });

    const mockAuthService = {
      async loginWithPassword() {
        await slowLoginPromise;
        return {
          tokens: { accessToken: 'stale-access', refreshToken: 'stale-refresh' },
          user: { id: 'stale-user-1', name: 'Stale User', role: 'CUSTOMER' },
        };
      },
    };

    const mockTokenStorage = {
      async saveAuthSession(acc, ref) {
        storedTokens = { acc, ref };
      },
      async clearTokens() {
        storedTokens = null;
      },
    };

    // 1. Slow login begins (seq 1)
    const runLogin = async () => {
      const currentSeq = ++sessionSequence;
      const res = await mockAuthService.loginWithPassword();

      if (currentSeq !== sessionSequence) {
        throw new Error('Login cancelled by subsequent user action');
      }

      await mockTokenStorage.saveAuthSession(res.tokens.accessToken, res.tokens.refreshToken);

      if (currentSeq !== sessionSequence) {
        await mockTokenStorage.clearTokens();
        throw new Error('Login cancelled by subsequent user action');
      }

      currentUser = res.user;
    };

    const loginTask = runLogin();

    // 2. User logs out (seq 2)
    const logout = async () => {
      ++sessionSequence;
      await mockTokenStorage.clearTokens();
      currentUser = null;
    };

    await logout();
    assert.strictEqual(currentUser, null);
    assert.strictEqual(storedTokens, null);

    // 3. Stale login completes
    slowLoginResolve();
    await assert.rejects(loginTask, /Login cancelled/);

    // Stored tokens and current user remain null!
    assert.strictEqual(storedTokens, null);
    assert.strictEqual(currentUser, null);
  });
});

describe('Stage 6 - Route Protection Rules', () => {
  // Splash / Index routing
  const determineSplashRoute = ({ user, isLoading, isNetworkOffline }) => {
    if (isLoading) return { action: 'loading' };
    if (isNetworkOffline) return { action: 'offline-retry' };
    if (!user) return { action: 'redirect', href: '/(auth)/welcome' };
    if (user.role === 'CUSTOMER') return { action: 'redirect', href: '/customer/(tabs)' };
    if (user.role === 'HELPER') {
      if (user.approvalStatus === 'APPROVED') return { action: 'redirect', href: '/helper/(tabs)' };
      if (user.approvalStatus === 'PENDING_APPROVAL') return { action: 'redirect', href: '/helper/kyc' };
      return { action: 'redirect', href: '/(auth)/login' };
    }
    return { action: 'redirect', href: '/(auth)/welcome' };
  };

  // Customer Layout routing
  const determineCustomerLayoutRoute = ({ user, isLoading }) => {
    if (isLoading) return { action: 'loading' };
    if (!user) return { action: 'redirect', href: '/(auth)/login' };
    if (user.role !== 'CUSTOMER') {
      if (user.approvalStatus === 'APPROVED') return { action: 'redirect', href: '/helper/(tabs)' };
      if (user.approvalStatus === 'PENDING_APPROVAL') return { action: 'redirect', href: '/helper/kyc' };
      return { action: 'redirect', href: '/(auth)/login' };
    }
    return { action: 'render' };
  };

  // Helper Tab Layout routing
  const determineHelperTabLayoutRoute = ({ user, isLoading }) => {
    if (isLoading) return { action: 'loading' };
    if (!user) return { action: 'redirect', href: '/(auth)/login' };
    if (user.role !== 'HELPER') return { action: 'redirect', href: '/customer/(tabs)' };
    if (user.approvalStatus === 'PENDING_APPROVAL') return { action: 'redirect', href: '/helper/kyc' };
    if (user.approvalStatus !== 'APPROVED') return { action: 'redirect', href: '/(auth)/login' };
    return { action: 'render' };
  };

  // Helper KYC Screen routing
  const determineHelperKycRoute = ({ user, isLoading }) => {
    if (isLoading) return { action: 'loading' };
    if (!user) return { action: 'redirect', href: '/(auth)/login' };
    if (user.role === 'CUSTOMER') return { action: 'redirect', href: '/customer/(tabs)' };
    if (user.approvalStatus === 'APPROVED') return { action: 'redirect', href: '/helper/(tabs)' };
    if (user.approvalStatus !== 'PENDING_APPROVAL') return { action: 'redirect', href: '/(auth)/login' };
    return { action: 'render' };
  };

  describe('SplashScreen Route Guarding', () => {
    it('shows loading indicator while isLoading is true', () => {
      const res = determineSplashRoute({ isLoading: true, isNetworkOffline: false, user: null });
      assert.strictEqual(res.action, 'loading');
    });

    it('shows offline retry screen when isNetworkOffline is true', () => {
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: true, user: null });
      assert.strictEqual(res.action, 'offline-retry');
    });

    it('redirects unauthenticated user to /(auth)/welcome', () => {
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user: null });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/welcome' });
    });

    it('redirects CUSTOMER to /customer/(tabs)', () => {
      const user = { role: 'CUSTOMER' };
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/customer/(tabs)' });
    });

    it('redirects APPROVED HELPER to /helper/(tabs)', () => {
      const user = { role: 'HELPER', approvalStatus: 'APPROVED' };
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/helper/(tabs)' });
    });

    it('redirects PENDING_APPROVAL HELPER to /helper/kyc', () => {
      const user = { role: 'HELPER', approvalStatus: 'PENDING_APPROVAL' };
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/helper/kyc' });
    });

    it('redirects REJECTED HELPER to /(auth)/login', () => {
      const user = { role: 'HELPER', approvalStatus: 'REJECTED' };
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });

    it('redirects SUSPENDED HELPER to /(auth)/login', () => {
      const user = { role: 'HELPER', approvalStatus: 'SUSPENDED' };
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });

    it('redirects HELPER with undefined approvalStatus to /(auth)/login', () => {
      const user = { role: 'HELPER', approvalStatus: undefined };
      const res = determineSplashRoute({ isLoading: false, isNetworkOffline: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });
  });

  describe('Customer Layout Guarding', () => {
    it('redirects unauthenticated users to /(auth)/login', () => {
      const res = determineCustomerLayoutRoute({ isLoading: false, user: null });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });

    it('renders customer stack for CUSTOMER role', () => {
      const user = { role: 'CUSTOMER' };
      const res = determineCustomerLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'render' });
    });

    it('redirects APPROVED HELPER accessing customer layout to /helper/(tabs)', () => {
      const user = { role: 'HELPER', approvalStatus: 'APPROVED' };
      const res = determineCustomerLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/helper/(tabs)' });
    });

    it('redirects PENDING_APPROVAL HELPER accessing customer layout to /helper/kyc', () => {
      const user = { role: 'HELPER', approvalStatus: 'PENDING_APPROVAL' };
      const res = determineCustomerLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/helper/kyc' });
    });

    it('redirects REJECTED HELPER accessing customer layout to /(auth)/login', () => {
      const user = { role: 'HELPER', approvalStatus: 'REJECTED' };
      const res = determineCustomerLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });
  });

  describe('Helper Tab Layout Guarding', () => {
    it('redirects unauthenticated users to /(auth)/login', () => {
      const res = determineHelperTabLayoutRoute({ isLoading: false, user: null });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });

    it('redirects CUSTOMER accessing helper tabs to /customer/(tabs)', () => {
      const user = { role: 'CUSTOMER' };
      const res = determineHelperTabLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/customer/(tabs)' });
    });

    it('redirects PENDING_APPROVAL HELPER to /helper/kyc', () => {
      const user = { role: 'HELPER', approvalStatus: 'PENDING_APPROVAL' };
      const res = determineHelperTabLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/helper/kyc' });
    });

    it('redirects REJECTED HELPER accessing helper tabs to /(auth)/login', () => {
      const user = { role: 'HELPER', approvalStatus: 'REJECTED' };
      const res = determineHelperTabLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });

    it('renders tabs for APPROVED HELPER', () => {
      const user = { role: 'HELPER', approvalStatus: 'APPROVED' };
      const res = determineHelperTabLayoutRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'render' });
    });
  });

  describe('Helper KYC Screen Guarding', () => {
    it('redirects unauthenticated users to /(auth)/login', () => {
      const res = determineHelperKycRoute({ isLoading: false, user: null });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/(auth)/login' });
    });

    it('redirects CUSTOMER accessing KYC to /customer/(tabs)', () => {
      const user = { role: 'CUSTOMER' };
      const res = determineHelperKycRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/customer/(tabs)' });
    });

    it('redirects APPROVED HELPER accessing KYC to /helper/(tabs)', () => {
      const user = { role: 'HELPER', approvalStatus: 'APPROVED' };
      const res = determineHelperKycRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'redirect', href: '/helper/(tabs)' });
    });

    it('permits access to KYC screen for PENDING_APPROVAL HELPER', () => {
      const user = { role: 'HELPER', approvalStatus: 'PENDING_APPROVAL' };
      const res = determineHelperKycRoute({ isLoading: false, user });
      assert.deepStrictEqual(res, { action: 'render' });
    });

    it('redirects REJECTED or SUSPENDED HELPER accessing KYC to /(auth)/login', () => {
      const rejected = { role: 'HELPER', approvalStatus: 'REJECTED' };
      const suspended = { role: 'HELPER', approvalStatus: 'SUSPENDED' };
      assert.deepStrictEqual(determineHelperKycRoute({ isLoading: false, user: rejected }), {
        action: 'redirect',
        href: '/(auth)/login',
      });
      assert.deepStrictEqual(determineHelperKycRoute({ isLoading: false, user: suspended }), {
        action: 'redirect',
        href: '/(auth)/login',
      });
    });
  });
});
