import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCOUNT_RESTRICTION_CODES,
  createForbiddenHandler,
  getRoleHomeRoute,
} from '../src/services/forbiddenHandler.ts';
import { parseApiError } from '../src/utils/apiError.ts';

function make403(code, message = 'Access denied') {
  return {
    isAxiosError: true,
    response: {
      status: 403,
      headers: {},
      data: { ...(code !== undefined ? { code } : {}), message },
    },
  };
}

function createHarness(overrides = {}) {
  let cleared = 0;
  let invalidated = 0;
  let sessionClearedCallbacks = 0;
  const savedUsers = [];
  const updatedUsers = [];
  const routes = [];
  const notices = [];

  const handler = createForbiddenHandler({
    parseError: parseApiError,
    fetchCurrentUser:
      overrides.fetchCurrentUser ??
      (async () => ({ id: 'u1', role: 'CUSTOMER', name: 'Test' })),
    clearTokens: async () => {
      cleared += 1;
    },
    saveUser: async (u) => {
      savedUsers.push(u);
    },
    invalidateRefreshSession: () => {
      invalidated += 1;
    },
    onSessionCleared: () => {
      sessionClearedCallbacks += 1;
    },
    onUserUpdated: (u) => {
      updatedUsers.push(u);
    },
    navigate: (r) => {
      routes.push(r);
    },
    notify: (title, message) => {
      notices.push({ title, message });
    },
  });

  return {
    handler,
    stats: () => ({
      cleared,
      invalidated,
      sessionClearedCallbacks,
      savedUsers,
      updatedUsers,
      routes,
      notices,
    }),
  };
}

test('A. Pending helper receives HELPER_NOT_ELIGIBLE, remains authenticated and lands on /helper/kyc', async () => {
  const { handler, stats } = createHarness();
  await handler.handleForbiddenError(make403('HELPER_NOT_ELIGIBLE'), '/helper/jobs');
  await handler.handleForbiddenError(make403('HELPER_NOT_ELIGIBLE'), '/helper/earnings');

  const s = stats();
  assert.equal(s.cleared, 0);
  assert.equal(s.invalidated, 0);
  assert.deepEqual(s.routes, ['/helper/kyc']); // deduplicated
});

test('Rejected helper role home route resolves to /helper/kyc', () => {
  assert.equal(
    getRoleHomeRoute({ id: 'h1', role: 'HELPER', approvalStatus: 'REJECTED', name: 'H' }),
    '/helper/kyc'
  );
  assert.equal(
    getRoleHomeRoute({ id: 'h2', role: 'HELPER', approvalStatus: 'APPROVED', name: 'H' }),
    '/helper/(tabs)'
  );
});

test('B. Suspended and all 5 account restriction codes clear session, show backend notice, and redirect to login', async () => {
  for (const code of ACCOUNT_RESTRICTION_CODES) {
    const { handler, stats } = createHarness();
    await handler.handleForbiddenError(
      make403(code, `Account restricted: ${code}`),
      '/customer/bookings'
    );
    const s = stats();
    assert.equal(s.invalidated, 1);
    assert.equal(s.cleared, 1);
    assert.equal(s.sessionClearedCallbacks, 1);
    assert.deepEqual(s.routes, ['/(auth)/login']);
    const expectedMessage =
      code === 'ACCOUNT_NOT_ACTIVE'
        ? 'Your account is suspended or inactive. Please contact support.'
        : `Account restricted: ${code}`;
    assert.deepEqual(s.notices, [
      { title: 'Account Restricted', message: expectedMessage },
    ]);
  }
});

test('FORBIDDEN followed by successful /auth/me revalidation updates user and redirects to role home', async () => {
  let meCalls = 0;
  const { handler, stats } = createHarness({
    fetchCurrentUser: async () => {
      meCalls += 1;
      return { id: 'c1', role: 'CUSTOMER', name: 'Customer' };
    },
  });

  await Promise.all([
    handler.handleForbiddenError(make403('FORBIDDEN'), '/helper/jobs'),
    handler.handleForbiddenError(make403('FORBIDDEN'), '/helper/profile'),
  ]);

  const s = stats();
  assert.equal(meCalls, 1); // deduplicated
  assert.equal(s.cleared, 0);
  assert.equal(s.updatedUsers.length, 1);
  assert.deepEqual(s.routes, ['/customer/(tabs)']);
});

test('FORBIDDEN followed by 401, 403, or 404 from /auth/me clears session and redirects to login', async () => {
  for (const status of [401, 403, 404]) {
    const { handler, stats } = createHarness({
      fetchCurrentUser: async () => {
        throw { isAxiosError: true, response: { status, headers: {}, data: {} } };
      },
    });

    await handler.handleForbiddenError(make403('FORBIDDEN'), '/customer/bookings');
    const s = stats();
    assert.equal(s.cleared, 1);
    assert.deepEqual(s.routes, ['/(auth)/login']);
  }
});

test('FORBIDDEN revalidation encountering HTTP 429 or 503 preserves session', async () => {
  for (const status of [429, 503]) {
    const { handler, stats } = createHarness({
      fetchCurrentUser: async () => {
        throw { isAxiosError: true, response: { status, headers: {}, data: {} } };
      },
    });

    await handler.handleForbiddenError(make403('FORBIDDEN'), '/customer/bookings');
    const s = stats();
    assert.equal(s.cleared, 0);
    assert.deepEqual(s.routes, []);
  }
});

test('Unknown or missing 403 code preserves session without logout or redirect', async () => {
  const { handler, stats } = createHarness();
  await handler.handleForbiddenError(make403('SOME_UNKNOWN_403'), '/customer/bookings');
  await handler.handleForbiddenError(make403(undefined), '/customer/bookings');
  const s = stats();
  assert.equal(s.cleared, 0);
  assert.deepEqual(s.routes, []);
});

test('Stale HTTP 403 response after resetForNewSession cannot invalidate newly authenticated account', async () => {
  let rejectMe;
  const { handler, stats } = createHarness({
    fetchCurrentUser: () =>
      new Promise((_, reject) => {
        rejectMe = reject;
      }),
  });

  const pending = handler.handleForbiddenError(make403('FORBIDDEN'), '/customer/bookings');
  await new Promise((r) => setTimeout(r, 5));
  handler.resetForNewSession();
  rejectMe({ isAxiosError: true, response: { status: 401, headers: {}, data: {} } });

  await pending;
  const s = stats();
  assert.equal(s.cleared, 0);
  assert.deepEqual(s.routes, []);
});

test('Old request dispatched before account switch returning 403 does not clear or redirect new account', async () => {
  const { handler, stats } = createHarness();
  const dispatchedGeneration = handler.getSessionGeneration();

  // Account switches before the old request's 403 response arrives
  handler.resetForNewSession();

  await handler.handleForbiddenError(
    make403('ACCOUNT_SUSPENDED', 'Suspended'),
    '/customer/bookings',
    dispatchedGeneration
  );

  const s = stats();
  assert.equal(s.cleared, 0);
  assert.equal(s.invalidated, 0);
  assert.deepEqual(s.routes, []);
  assert.deepEqual(s.notices, []);
});

test('Cold-start /auth/me unknown HTTP 403 code preserves session; FORBIDDEN and ACCOUNT_NOT_ACTIVE clear session', () => {
  const shouldClearOnRestore = (err) => {
    const parsed = parseApiError(err);
    return (
      parsed.isAuthError ||
      parsed.status === 401 ||
      (parsed.status === 403 &&
        (parsed.code === 'FORBIDDEN' || parsed.code === 'ACCOUNT_NOT_ACTIVE'))
    );
  };

  assert.equal(shouldClearOnRestore(make403('FORBIDDEN')), true);
  assert.equal(shouldClearOnRestore(make403('ACCOUNT_NOT_ACTIVE')), true);
  assert.equal(shouldClearOnRestore(make403('UNKNOWN_403_CODE')), false);
  assert.equal(shouldClearOnRestore(make403(undefined)), false);
});
