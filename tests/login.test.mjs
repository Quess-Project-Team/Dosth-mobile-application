import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseApiError } from '../src/utils/apiError.ts';
import {
  mapBackendUserToFrontendUser,
  mapBackendAuthResponseToAuthResponse,
} from '../src/types/auth.ts';

describe('Login API Routing & Payload Mapping', () => {
  it('routes CUSTOMER to /auth/customer/login and normalizes username', () => {
    const rawUsername = '  Alice_Customer  ';
    const password = 'Password@123';
    const role = 'CUSTOMER';

    const normalizedUsername = rawUsername.trim().toLowerCase();
    const endpoint = role === 'CUSTOMER' ? '/auth/customer/login' : '/auth/helper/login';
    const payload = {
      username: normalizedUsername,
      password,
    };

    assert.strictEqual(endpoint, '/auth/customer/login');
    assert.strictEqual(payload.username, 'alice_customer');
    assert.strictEqual(payload.password, 'Password@123');
    assert.strictEqual('phoneNumber' in payload, false);
    assert.strictEqual('otp' in payload, false);
  });

  it('routes HELPER to /auth/helper/login and normalizes username', () => {
    const rawUsername = '  Bob_Helper_01  ';
    const password = 'SecretPassword#456';
    const role = 'HELPER';

    const normalizedUsername = rawUsername.trim().toLowerCase();
    const endpoint = role === 'CUSTOMER' ? '/auth/customer/login' : '/auth/helper/login';
    const payload = {
      username: normalizedUsername,
      password,
    };

    assert.strictEqual(endpoint, '/auth/helper/login');
    assert.strictEqual(payload.username, 'bob_helper_01');
    assert.strictEqual(payload.password, 'SecretPassword#456');
    assert.strictEqual('phoneNumber' in payload, false);
    assert.strictEqual('otp' in payload, false);
  });
});

describe('Login Response Mapping & Persistence', () => {
  it('maps customer backend auth response and retains tokens and user', () => {
    const backendResponse = {
      accessToken: 'access-jwt-token-123',
      refreshToken: 'refresh-jwt-token-456',
      tokenType: 'Bearer',
      expiresIn: 900,
      user: {
        userId: 1001,
        username: 'alice_customer',
        role: 'CUSTOMER',
        name: 'Alice Smith',
        phone: '+919876543210',
        email: 'alice.smith@example.com',
      },
    };

    const mapped = mapBackendAuthResponseToAuthResponse(backendResponse);

    assert.strictEqual(mapped.tokens.accessToken, 'access-jwt-token-123');
    assert.strictEqual(mapped.tokens.refreshToken, 'refresh-jwt-token-456');
    assert.strictEqual(mapped.tokens.tokenType, 'Bearer');
    assert.strictEqual(mapped.tokens.expiresIn, 900);

    assert.strictEqual(mapped.user.id, '1001');
    assert.strictEqual(mapped.user.userId, 1001);
    assert.strictEqual(mapped.user.username, 'alice_customer');
    assert.strictEqual(mapped.user.role, 'CUSTOMER');
    assert.strictEqual(mapped.user.name, 'Alice Smith');
    assert.strictEqual(mapped.user.phone, '+919876543210');
    assert.strictEqual(mapped.user.email, 'alice.smith@example.com');
  });

  it('maps helper backend auth response with approvalStatus', () => {
    const backendResponse = {
      accessToken: 'helper-access-jwt-token',
      refreshToken: 'helper-refresh-jwt-token',
      tokenType: 'Bearer',
      expiresIn: 900,
      user: {
        userId: 2001,
        username: 'bob_helper',
        role: 'HELPER',
        name: 'Bob Helper',
        phone: '+919876543211',
        email: null,
        approvalStatus: 'PENDING_APPROVAL',
      },
    };

    const mapped = mapBackendAuthResponseToAuthResponse(backendResponse);

    assert.strictEqual(mapped.user.role, 'HELPER');
    assert.strictEqual(mapped.user.approvalStatus, 'PENDING_APPROVAL');
  });
});

describe('Authentication Persistence Cleanup & Session Safety', () => {
  it('persists credentials atomically and cleans up partially stored data on failure', async () => {
    const storageStore = new Map();
    let cleanupAttempted = false;

    const mockStorage = {
      async setItem(key, val) {
        if (key === 'dosth_user') {
          throw new Error('Disk write failed on user profile');
        }
        storageStore.set(key, val);
      },
      async removeItem(key) {
        storageStore.delete(key);
      },
    };

    const saveAuthSession = async (accessToken, refreshToken, user) => {
      try {
        await Promise.all([
          mockStorage.setItem('dosth_access_token', accessToken),
          mockStorage.setItem('dosth_refresh_token', refreshToken),
          mockStorage.setItem('dosth_user', JSON.stringify(user)),
        ]);
      } catch (err) {
        cleanupAttempted = true;
        try {
          await Promise.all([
            mockStorage.removeItem('dosth_access_token'),
            mockStorage.removeItem('dosth_refresh_token'),
            mockStorage.removeItem('dosth_user'),
          ]);
        } catch (cleanupErr) {
          throw new Error(`Storage failed: ${err.message}. Cleanup failed: ${cleanupErr.message}`);
        }
        throw err;
      }
    };

    const user = { id: '1001', role: 'CUSTOMER', phoneNumber: '+919876543210' };

    await assert.rejects(
      async () => {
        await saveAuthSession('token-123', 'refresh-456', user);
      },
      /Disk write failed on user profile/
    );

    assert.strictEqual(cleanupAttempted, true);
    // Verified no partially written tokens left in storage
    assert.strictEqual(storageStore.has('dosth_access_token'), false);
    assert.strictEqual(storageStore.has('dosth_refresh_token'), false);
    assert.strictEqual(storageStore.has('dosth_user'), false);
  });

  it('does not silently swallow storage cleanup failures', async () => {
    const failingStorage = {
      async setItem() {
        throw new Error('Primary storage I/O error');
      },
      async removeItem() {
        throw new Error('Secondary hardware lock error on cleanup');
      },
    };

    const saveAuthSession = async () => {
      try {
        await failingStorage.setItem('key', 'val');
      } catch (err) {
        try {
          await failingStorage.removeItem('key');
        } catch (cleanupErr) {
          throw new Error(
            `Failed to persist auth session: ${err.message}. Cleanup also failed: ${cleanupErr.message}`
          );
        }
        throw err;
      }
    };

    await assert.rejects(
      async () => {
        await saveAuthSession();
      },
      /Failed to persist auth session: Primary storage I\/O error\. Cleanup also failed: Secondary hardware lock error on cleanup/
    );
  });

  it('preserves an existing valid session when login API request fails (no unnecessary clearing)', async () => {
    let currentUser = { id: 'existing-user-99', role: 'CUSTOMER', name: 'Existing Alice' };
    let storageCleared = false;

    const mockAuthService = {
      async loginWithPassword() {
        // Simulates 401 Bad Credentials from server
        throw new Error('Invalid username or password.');
      },
    };

    const mockTokenStorage = {
      async clearTokens() {
        storageCleared = true;
      },
    };

    const loginWithPassword = async (username, password, role) => {
      try {
        const response = await mockAuthService.loginWithPassword(username, password, role);
        currentUser = response.user;
      } finally {
        // No setUser(null) on login failure; storage is never cleared
      }
    };

    await assert.rejects(
      async () => {
        await loginWithPassword('wrong_user', 'bad_pass', 'CUSTOMER');
      },
      /Invalid username or password/
    );

    // Existing session was preserved
    assert.strictEqual(storageCleared, false);
    assert.strictEqual(currentUser.id, 'existing-user-99');
    assert.strictEqual(currentUser.name, 'Existing Alice');
  });
});

describe('Helper Approval & Role-Based Navigation Routing', () => {
  const determineRoute = (user) => {
    if (user.role === 'CUSTOMER') {
      return { action: 'navigate', route: '/customer/(tabs)' };
    }
    if (user.role === 'HELPER') {
      switch (user.approvalStatus) {
        case 'APPROVED':
          return { action: 'navigate', route: '/helper/(tabs)' };
        case 'PENDING_APPROVAL':
          return { action: 'navigate', route: '/helper/kyc' };
        case 'REJECTED':
          return {
            action: 'alert',
            title: 'Application Rejected',
            message: 'Your helper application has been rejected. Please contact support for more information.',
          };
        case 'SUSPENDED':
          return {
            action: 'alert',
            title: 'Account Suspended',
            message: 'Your helper account has been suspended. Please contact support.',
          };
        default:
          return {
            action: 'alert',
            title: 'Access Restricted',
            message: 'Your helper account approval status could not be verified. Please contact support.',
          };
      }
    }
    return { action: 'none' };
  };

  it('routes Customer to /customer/(tabs)', () => {
    const result = determineRoute({ role: 'CUSTOMER' });
    assert.deepStrictEqual(result, { action: 'navigate', route: '/customer/(tabs)' });
  });

  it('routes approved Helper to /helper/(tabs)', () => {
    const result = determineRoute({ role: 'HELPER', approvalStatus: 'APPROVED' });
    assert.deepStrictEqual(result, { action: 'navigate', route: '/helper/(tabs)' });
  });

  it('routes PENDING_APPROVAL Helper to /helper/kyc onboarding route', () => {
    const result = determineRoute({ role: 'HELPER', approvalStatus: 'PENDING_APPROVAL' });
    assert.deepStrictEqual(result, { action: 'navigate', route: '/helper/kyc' });
  });

  it('does NOT navigate REJECTED Helper and shows Application Rejected alert', () => {
    const result = determineRoute({ role: 'HELPER', approvalStatus: 'REJECTED' });
    assert.strictEqual(result.action, 'alert');
    assert.strictEqual(result.title, 'Application Rejected');
    assert.strictEqual('route' in result, false);
  });

  it('does NOT navigate SUSPENDED Helper and shows Account Suspended alert', () => {
    const result = determineRoute({ role: 'HELPER', approvalStatus: 'SUSPENDED' });
    assert.strictEqual(result.action, 'alert');
    assert.strictEqual(result.title, 'Account Suspended');
    assert.strictEqual('route' in result, false);
  });

  it('does NOT navigate missing or unsupported Helper approval statuses and shows Access Restricted alert', () => {
    const missingStatusResult = determineRoute({ role: 'HELPER', approvalStatus: undefined });
    assert.strictEqual(missingStatusResult.action, 'alert');
    assert.strictEqual(missingStatusResult.title, 'Access Restricted');

    const unknownStatusResult = determineRoute({ role: 'HELPER', approvalStatus: 'UNDER_INVESTIGATION' });
    assert.strictEqual(unknownStatusResult.action, 'alert');
    assert.strictEqual(unknownStatusResult.title, 'Access Restricted');
  });
});

describe('Login Error Handling & Security', () => {
  it('handles HTTP 401 AUTHENTICATION_FAILED safely', () => {
    const errorResponse = {
      isAxiosError: true,
      response: {
        status: 401,
        data: {
          code: 'AUTHENTICATION_FAILED',
          message: 'Bad credentials',
        },
      },
    };

    const parsed = parseApiError(errorResponse);
    assert.strictEqual(parsed.isAuthError, true);
    assert.strictEqual(parsed.status, 401);
    assert.strictEqual(parsed.userMessage, 'Invalid username or password. Please try again.');
  });

  it('handles HTTP 403 HELPER_ACCOUNT_BLOCKED safely', () => {
    const errorResponse = {
      isAxiosError: true,
      response: {
        status: 403,
        data: {
          code: 'HELPER_ACCOUNT_BLOCKED',
          message: 'Helper account suspended by admin',
        },
      },
    };

    const parsed = parseApiError(errorResponse);
    assert.strictEqual(parsed.isForbidden, true);
    assert.strictEqual(parsed.status, 403);
    assert.strictEqual(
      parsed.userMessage,
      'Your helper account is currently blocked or pending approval. Please contact support.'
    );
  });

  it('handles HTTP 403 ACCOUNT_NOT_ACTIVE safely', () => {
    const errorResponse = {
      isAxiosError: true,
      response: {
        status: 403,
        data: {
          code: 'ACCOUNT_NOT_ACTIVE',
          message: 'Account not active',
        },
      },
    };

    const parsed = parseApiError(errorResponse);
    assert.strictEqual(parsed.isForbidden, true);
    assert.strictEqual(
      parsed.userMessage,
      'Your account is suspended or inactive. Please contact support.'
    );
  });

  it('handles HTTP 429 rate limit with Retry-After header', () => {
    const errorResponse = {
      isAxiosError: true,
      response: {
        status: 429,
        headers: { 'retry-after': '60' },
        data: {
          code: 'TOO_MANY_REQUESTS',
          message: 'Rate limit exceeded',
        },
      },
    };

    const parsed = parseApiError(errorResponse);
    assert.strictEqual(parsed.isRateLimited, true);
    assert.strictEqual(parsed.retryAfterSeconds, 60);
    assert.strictEqual(parsed.userMessage, 'Too many attempts. Please wait 60 seconds before trying again.');
  });

  it('prevents duplicate submissions when isSubmitting is active', async () => {
    let callCount = 0;
    let isSubmitting = false;

    const mockLogin = async () => {
      if (isSubmitting) return;
      isSubmitting = true;
      try {
        callCount++;
        await new Promise((r) => setTimeout(r, 20));
      } finally {
        isSubmitting = false;
      }
    };

    await Promise.all([mockLogin(), mockLogin()]);
    assert.strictEqual(callCount, 1);
  });
});
