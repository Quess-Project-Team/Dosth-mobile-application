import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createForbiddenHandler,
  isTargetAccountNotFoundEndpoint,
} from '../src/services/forbiddenHandler.ts';
import { parseApiError } from '../src/utils/apiError.ts';

function make404(code, message = 'Not found') {
  return {
    isAxiosError: true,
    response: {
      status: 404,
      headers: {},
      data: { ...(code !== undefined ? { code } : {}), message },
    },
  };
}

function make403(code, message = 'Forbidden') {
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
  const routes = [];
  const updatedUsers = [];

  const handler = createForbiddenHandler({
    parseError: parseApiError,
    fetchCurrentUser:
      overrides.fetchCurrentUser ??
      (async () => ({ id: 'u1', role: 'CUSTOMER', name: 'Test' })),
    clearTokens: async () => {
      cleared += 1;
    },
    saveUser: async () => {},
    invalidateRefreshSession: () => {
      invalidated += 1;
    },
    onSessionCleared: () => {},
    onUserUpdated: (u) => {
      updatedUsers.push(u);
    },
    navigate: (r) => {
      routes.push(r);
    },
    notify: () => {},
  });

  return {
    handler,
    stats: () => ({ cleared, invalidated, routes, updatedUsers }),
  };
}

test('isTargetAccountNotFoundEndpoint matches all 3 account endpoints with query params and base URLs', () => {
  assert.equal(isTargetAccountNotFoundEndpoint('/customers/me'), true);
  assert.equal(isTargetAccountNotFoundEndpoint('/customers/me/addresses?page=1'), true);
  assert.equal(isTargetAccountNotFoundEndpoint('http://localhost:8080/api/v1/helpers/me/kyc'), true);
  assert.equal(isTargetAccountNotFoundEndpoint('/api/v1/customers/me/'), true);

  assert.equal(isTargetAccountNotFoundEndpoint('/bookings/123'), false);
  assert.equal(isTargetAccountNotFoundEndpoint('/services/categories'), false);
  assert.equal(isTargetAccountNotFoundEndpoint('/helpers/42/picture'), false);
});

test('All 3 account endpoints with CUSTOMER_NOT_FOUND or NOT_FOUND trigger /auth/me and preserve session on 200', async () => {
  for (const url of ['/customers/me', '/customers/me/addresses', '/helpers/me/kyc']) {
    for (const code of ['CUSTOMER_NOT_FOUND', 'NOT_FOUND']) {
      let meCalls = 0;
      const { handler, stats } = createHarness({
        fetchCurrentUser: async () => {
          meCalls += 1;
          return { id: 'u1', role: 'CUSTOMER', name: 'Test' };
        },
      });

      await handler.handleNotFoundError(make404(code), url);
      const s = stats();
      assert.equal(meCalls, 1);
      assert.equal(s.cleared, 0);
      assert.deepEqual(s.routes, []); // stays on screen for resource error handling
    }
  }
});

test('Failed /auth/me revalidation with 401, 403, or 404 clears session and redirects to login', async () => {
  for (const status of [401, 403, 404]) {
    const { handler, stats } = createHarness({
      fetchCurrentUser: async () => {
        throw { isAxiosError: true, response: { status, headers: {}, data: {} } };
      },
    });

    await handler.handleNotFoundError(make404('CUSTOMER_NOT_FOUND'), '/customers/me');
    const s = stats();
    assert.equal(s.cleared, 1);
    assert.equal(s.invalidated, 1);
    assert.deepEqual(s.routes, ['/(auth)/login']);
  }
});

test('/auth/me returning 429, 503, or network failure preserves session', async () => {
  for (const err of [
    { isAxiosError: true, response: { status: 429, headers: {}, data: {} } },
    { isAxiosError: true, response: { status: 503, headers: {}, data: {} } },
    Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }),
  ]) {
    const { handler, stats } = createHarness({
      fetchCurrentUser: async () => {
        throw err;
      },
    });

    await handler.handleNotFoundError(make404('NOT_FOUND'), '/helpers/me/kyc');
    const s = stats();
    assert.equal(s.cleared, 0);
    assert.deepEqual(s.routes, []);
  }
});

test('Unrelated 404 endpoints and unknown 404 codes do not trigger revalidation', async () => {
  let meCalls = 0;
  const { handler, stats } = createHarness({
    fetchCurrentUser: async () => {
      meCalls += 1;
      return { id: 'u1', role: 'CUSTOMER', name: 'Test' };
    },
  });

  await handler.handleNotFoundError(make404('NOT_FOUND'), '/bookings/123');
  await handler.handleNotFoundError(make404('RESOURCE_MISSING'), '/customers/me');
  await handler.handleNotFoundError(make404(undefined), '/customers/me');

  assert.equal(meCalls, 0);
  assert.equal(stats().cleared, 0);
});

test('Concurrent HTTP 403 and HTTP 404 share a single /auth/me revalidation', async () => {
  let meCalls = 0;
  const { handler } = createHarness({
    fetchCurrentUser: async () => {
      meCalls += 1;
      await new Promise((r) => setTimeout(r, 10));
      return { id: 'u1', role: 'CUSTOMER', name: 'Test' };
    },
  });

  await Promise.all([
    handler.handleForbiddenError(make403('FORBIDDEN'), '/customers/me'),
    handler.handleNotFoundError(make404('CUSTOMER_NOT_FOUND'), '/customers/me/addresses'),
  ]);

  assert.equal(meCalls, 1);
});

test('Stale HTTP 404 dispatched before account switch cannot clear new account', async () => {
  const { handler, stats } = createHarness({
    fetchCurrentUser: async () => {
      throw { isAxiosError: true, response: { status: 401, headers: {}, data: {} } };
    },
  });

  const gen = handler.getSessionGeneration();
  handler.resetForNewSession();

  await handler.handleNotFoundError(make404('CUSTOMER_NOT_FOUND'), '/customers/me', gen);
  assert.equal(stats().cleared, 0);
  assert.deepEqual(stats().routes, []);
});
