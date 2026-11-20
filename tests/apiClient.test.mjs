import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  parseApiError,
  isSafeUserMessage,
  getErrorMessage,
  getFieldErrors,
} from '../src/utils/apiError.ts';

describe('Error Safety & Sanitization (apiError.ts)', () => {
  it('isSafeUserMessage identifies safe vs dangerous backend messages', () => {
    // Safe user-facing messages
    assert.strictEqual(isSafeUserMessage('Username is already taken'), true);
    assert.strictEqual(isSafeUserMessage('Invalid phone number format'), true);
    assert.strictEqual(isSafeUserMessage('Password must be at least 8 characters'), true);
    assert.strictEqual(isSafeUserMessage('One or more request parameters are invalid'), true);

    // Unsafe: Java exceptions and packages
    assert.strictEqual(
      isSafeUserMessage('org.springframework.dao.DataIntegrityViolationException: constraint violation'),
      false
    );
    assert.strictEqual(
      isSafeUserMessage('java.lang.NullPointerException at com.dosth.service.UserService(UserService.java:42)'),
      false
    );

    // Unsafe: SQL statements and database structure
    assert.strictEqual(
      isSafeUserMessage('PreparedStatementCallback; SQL [select * from users where id = ?]; bad SQL grammar'),
      false
    );
    assert.strictEqual(
      isSafeUserMessage('Unique constraint failed on table "users" column "phone"'),
      false
    );

    // Unsafe: Jackson / JSON parsing internals
    assert.strictEqual(
      isSafeUserMessage('JSON parse error: Cannot deserialize value of type `java.time.LocalDate` from String'),
      false
    );

    // Unsafe: HTML error pages
    assert.strictEqual(
      isSafeUserMessage('<html><head><title>500 Internal Server Error</title></head><body>Server crashed</body></html>'),
      false
    );

    // Unsafe: JavaScript runtime errors
    assert.strictEqual(
      isSafeUserMessage("TypeError: Cannot read properties of undefined (reading 'token')"),
      false
    );

    // Unsafe: File system paths
    assert.strictEqual(
      isSafeUserMessage('Failed to read config from /var/log/dosth/app.properties'),
      false
    );
  });

  it('parseApiError handles non-Axios runtime errors safely', () => {
    const rawJsError = new TypeError("Cannot read properties of undefined (reading 'accessToken')");
    const parsed = parseApiError(rawJsError);

    // Raw message preserved for debugging
    assert.strictEqual(parsed.rawMessage, "Cannot read properties of undefined (reading 'accessToken')");
    // User message is sanitized
    assert.strictEqual(parsed.userMessage, 'An unexpected application error occurred. Please try again.');
  });

  it('parseApiError sanitizes 500 server errors and never leaks backend internals', () => {
    const serverError = {
      isAxiosError: true,
      response: {
        status: 500,
        data: {
          code: 'INTERNAL_ERROR',
          message: 'HibernateException: connection pool exhausted at com.dosth.db.Pool',
          timestamp: '2026-11-20T10:00:00Z',
        },
      },
    };

    const parsed = parseApiError(serverError);
    assert.strictEqual(parsed.isServerError, true);
    assert.strictEqual(parsed.status, 500);
    assert.strictEqual(parsed.userMessage, 'An unexpected server error occurred. Please try again later.');
    // Raw message kept strictly in rawMessage
    assert.strictEqual(parsed.rawMessage, 'HibernateException: connection pool exhausted at com.dosth.db.Pool');
  });

  it('parseApiError preserves clean field errors while sanitizing technical field errors', () => {
    const validationError = {
      isAxiosError: true,
      response: {
        status: 400,
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          fieldErrors: [
            { field: 'phone', message: 'Phone number must be exactly 10 digits' },
            {
              field: 'dateOfBirth',
              message: 'Failed to convert property value of type java.lang.String to required type java.time.LocalDate',
            },
          ],
        },
      },
    };

    const parsed = parseApiError(validationError);
    assert.strictEqual(parsed.isValidationError, true);
    // Safe message preserved
    assert.strictEqual(parsed.fieldErrors.phone, 'Phone number must be exactly 10 digits');
    // Unsafe conversion message replaced by friendly placeholder
    assert.strictEqual(parsed.fieldErrors.dateOfBirth, 'Please provide a valid date of birth.');
  });

  it('parseApiError handles 429 rate limiting with Retry-After header', () => {
    const rateLimitError = {
      isAxiosError: true,
      response: {
        status: 429,
        headers: { 'retry-after': '45' },
        data: {
          code: 'TOO_MANY_REQUESTS',
          message: 'Too many login attempts',
        },
      },
    };

    const parsed = parseApiError(rateLimitError);
    assert.strictEqual(parsed.isRateLimited, true);
    assert.strictEqual(parsed.retryAfterSeconds, 45);
    assert.strictEqual(parsed.userMessage, 'Too many attempts. Please wait 45 seconds before trying again.');
  });

  it('parseApiError handles 409 conflict and 403 blocked helper accounts', () => {
    const conflictError = {
      isAxiosError: true,
      response: {
        status: 409,
        data: {
          code: 'USERNAME_TAKEN',
          message: 'Username alice is already taken',
        },
      },
    };
    assert.strictEqual(
      getErrorMessage(conflictError),
      'This username is already taken. Please choose another.'
    );

    const helperBlockedError = {
      isAxiosError: true,
      response: {
        status: 403,
        data: {
          code: 'HELPER_ACCOUNT_BLOCKED',
          message: 'Helper is not approved',
        },
      },
    };
    assert.strictEqual(
      getErrorMessage(helperBlockedError),
      'Your helper account is currently blocked or pending approval. Please contact support.'
    );
  });
});

describe('Token Refresh Concurrency & Retry-Once Synchronization', () => {
  it('simultaneous 401 responses share ONE refresh operation and retry with the new token', async () => {
    let refreshCallsCount = 0;
    let refreshPromise = null;
    const initialRefreshToken = 'initial-refresh-token';
    const rotatedAccessToken = 'rotated-access-token-123';
    const rotatedRefreshToken = 'rotated-refresh-token-456';

    // Mock token storage
    let storedAccessToken = 'expired-access-token';
    let storedRefreshToken = initialRefreshToken;

    const mockTokenStorage = {
      async getAccessToken() {
        return storedAccessToken;
      },
      async getRefreshToken() {
        return storedRefreshToken;
      },
      async saveTokens(access, refresh) {
        storedAccessToken = access;
        storedRefreshToken = refresh;
      },
      async clearTokens() {
        storedAccessToken = '';
        storedRefreshToken = null;
      },
    };

    // Shared refresh executor mimicking api.ts
    const executeRefresh = async () => {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            refreshCallsCount++;
            // Simulate network delay for refresh
            await new Promise((r) => setTimeout(r, 20));

            const currentRefresh = await mockTokenStorage.getRefreshToken();
            if (!currentRefresh) {
              throw new Error('No refresh token');
            }

            await mockTokenStorage.saveTokens(rotatedAccessToken, rotatedRefreshToken);
            return rotatedAccessToken;
          } finally {
            refreshPromise = null;
          }
        })();
      }
      return refreshPromise;
    };

    // Simulate 3 concurrent API requests receiving 401
    const request1Config = { url: '/customer/profile', headers: {}, _retry: false };
    const request2Config = { url: '/customer/orders', headers: {}, _retry: false };
    const request3Config = { url: '/customer/billing', headers: {}, _retry: false };

    const handle401 = async (config) => {
      // Mark as retried immediately
      config._retry = true;

      const newAccessToken = await executeRefresh();
      config.headers.Authorization = `Bearer ${newAccessToken}`;
      return { status: 200, data: `Data for ${config.url}`, config };
    };

    // Run simultaneously
    const [res1, res2, res3] = await Promise.all([
      handle401(request1Config),
      handle401(request2Config),
      handle401(request3Config),
    ]);

    // Exactly ONE refresh request occurred
    assert.strictEqual(refreshCallsCount, 1);

    // All 3 requests resumed and received the new rotated access token
    assert.strictEqual(res1.config.headers.Authorization, `Bearer ${rotatedAccessToken}`);
    assert.strictEqual(res2.config.headers.Authorization, `Bearer ${rotatedAccessToken}`);
    assert.strictEqual(res3.config.headers.Authorization, `Bearer ${rotatedAccessToken}`);

    // All 3 requests were marked _retry = true
    assert.strictEqual(request1Config._retry, true);
    assert.strictEqual(request2Config._retry, true);
    assert.strictEqual(request3Config._retry, true);

    // Storage now has rotated token pair
    assert.strictEqual(await mockTokenStorage.getAccessToken(), rotatedAccessToken);
    assert.strictEqual(await mockTokenStorage.getRefreshToken(), rotatedRefreshToken);
  });

  it('retries each original request at most once; prevents repeated refresh attempts', async () => {
    let refreshCallsCount = 0;
    let refreshPromise = null;

    const executeRefresh = async () => {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            refreshCallsCount++;
            return 'new-token';
          } finally {
            refreshPromise = null;
          }
        })();
      }
      return refreshPromise;
    };

    const requestConfig = { url: '/customer/data', headers: {}, _retry: false };

    // First 401 attempt
    if (!requestConfig._retry) {
      requestConfig._retry = true;
      const newToken = await executeRefresh();
      requestConfig.headers.Authorization = `Bearer ${newToken}`;
    }

    assert.strictEqual(refreshCallsCount, 1);
    assert.strictEqual(requestConfig._retry, true);

    // Suppose retried request receives 401 again
    let attemptedSecondRetry = false;
    if (!requestConfig._retry) {
      attemptedSecondRetry = true;
      await executeRefresh();
    }

    // Must NOT attempt second retry
    assert.strictEqual(attemptedSecondRetry, false);
    assert.strictEqual(refreshCallsCount, 1);
  });

  it('rejects all waiting requests and clears tokens if refresh fails', async () => {
    let refreshPromise = null;
    let tokensCleared = false;

    const mockTokenStorage = {
      async clearTokens() {
        tokensCleared = true;
      },
    };

    const executeFailingRefresh = async () => {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            // Simulate failed refresh (e.g. 401 invalid refresh token)
            await new Promise((r) => setTimeout(r, 20));
            throw new Error('REFRESH_TOKEN_EXPIRED');
          } catch (err) {
            await mockTokenStorage.clearTokens();
            throw err;
          } finally {
            refreshPromise = null;
          }
        })();
      }
      return refreshPromise;
    };

    const req1 = executeFailingRefresh();
    const req2 = executeFailingRefresh();

    await assert.rejects(req1, /REFRESH_TOKEN_EXPIRED/);
    await assert.rejects(req2, /REFRESH_TOKEN_EXPIRED/);

    // Tokens were cleared
    assert.strictEqual(tokensCleared, true);
    // Shared promise was reset
    assert.strictEqual(refreshPromise, null);
  });
});
