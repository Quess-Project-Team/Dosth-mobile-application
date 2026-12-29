import test from 'node:test';
import assert from 'node:assert/strict';
import { createRefreshTokenManager } from '../src/services/refreshTokenManager.ts';
import { parseApiError } from '../src/utils/apiError.ts';

function createMemoryStorage(initial = { access: 'acc-1', refresh: 'ref-1' }) {
  let access = initial.access;
  let refresh = initial.refresh;
  let cleared = 0;
  return {
    async getRefreshToken() {
      return refresh;
    },
    async saveTokens(newAccess, newRefresh) {
      access = newAccess;
      refresh = newRefresh;
    },
    async clearAuth() {
      access = null;
      refresh = null;
      cleared += 1;
    },
    snapshot() {
      return { access, refresh, cleared };
    },
  };
}

function make429(retryAfter, message = 'Too many token refresh attempts. Try again later.') {
  return {
    isAxiosError: true,
    response: {
      status: 429,
      headers: retryAfter !== undefined ? { 'Retry-After': retryAfter } : {},
      data: { code: 'TOO_MANY_REQUESTS', message },
    },
  };
}

test('Short Retry-After (1s, 15s, 30s): waits once, retries once, and succeeds', async () => {
  for (const seconds of [1, 15, 30]) {
    const startMs = Date.now();
  let currentMs = startMs;
    const sleeps = [];
    let calls = 0;
    const storage = createMemoryStorage();

    const manager = createRefreshTokenManager({
      tokenStorage: storage,
      parseError: parseApiError,
      now: () => currentMs,
      sleep: async (ms) => {
        sleeps.push(ms);
        currentMs += ms;
      },
      executeRefreshRequest: async () => {
        calls += 1;
        if (calls === 1) throw make429(String(seconds));
        return { accessToken: `acc-${seconds}`, refreshToken: `ref-${seconds}` };
      },
    });

    const token = await manager.refreshAccessToken();
    assert.equal(token, `acc-${seconds}`);
    assert.equal(calls, 2);
    assert.ok(sleeps[0] >= seconds * 1000 && sleeps[0] <= seconds * 1000 + 50);
    assert.equal(storage.snapshot().cleared, 0);
  }
});

test('Short Retry-After followed by second 429 preserves session and stops retrying', async () => {
  const startMs = Date.now();
  let currentMs = startMs;
  let calls = 0;
  const storage = createMemoryStorage();

  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    now: () => currentMs,
    sleep: async (ms) => {
      currentMs += ms;
    },
    executeRefreshRequest: async () => {
      calls += 1;
      if (calls === 1) throw make429('10');
      throw make429('45');
    },
  });

  await assert.rejects(() => manager.refreshAccessToken());
  assert.equal(calls, 2);
  assert.equal(storage.snapshot().cleared, 0);
  assert.equal(storage.snapshot().refresh, 'ref-1');
  assert.ok(
    (manager.getCooldownDeadlineMs() ?? 0) >= startMs + 44_000
  );
});

test('Long Retry-After (31s, 60s, 120s): does not wait/retry, preserves session, notifies once, blocks until deadline', async () => {
  const startMs = Date.now();
  let currentMs = startMs;
  let calls = 0;
  const notifications = [];
  const storage = createMemoryStorage();

  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    now: () => currentMs,
    sleep: async () => {
      throw new Error('Should not sleep on long cooldown');
    },
    onLongCooldownNotify: (msg) => notifications.push(msg),
    executeRefreshRequest: async () => {
      calls += 1;
      if (calls === 1) throw make429('120');
      return { accessToken: 'acc-2', refreshToken: 'ref-2' };
    },
  });

  await assert.rejects(() => manager.refreshAccessToken());
  assert.equal(calls, 1);
  assert.equal(storage.snapshot().cleared, 0);
  assert.equal(notifications.length, 1);
  assert.equal(
    notifications[0],
    'Too many token refresh attempts. Try again later. Try again in 2 min.'
  );

  // Before deadline expires: no new refresh call, no duplicate notification
  currentMs += 60_000;
  await assert.rejects(() => manager.refreshAccessToken());
  assert.equal(calls, 1);
  assert.equal(notifications.length, 1);

  // After deadline expires: next eligible action refreshes normally
  currentMs += 61_000;
  const token = await manager.refreshAccessToken();
  assert.equal(token, 'acc-2');
  assert.equal(calls, 2);
});

test('HTTP-date Retry-After is supported for refresh cooldown', async () => {
  const currentMs = Date.now();
  const futureHeader = new Date(currentMs + 60_000).toUTCString();
  const storage = createMemoryStorage();

  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    now: () => currentMs,
    executeRefreshRequest: async () => {
      throw make429(futureHeader);
    },
  });

  await assert.rejects(() => manager.refreshAccessToken());
  assert.equal(storage.snapshot().cleared, 0);
  assert.ok((manager.getCooldownDeadlineMs() ?? 0) >= currentMs + 59_000);
});

test('Missing or malformed Retry-After preserves session without inventing waiting period', async () => {
  for (const header of [undefined, 'bad-value', '-5']) {
    let calls = 0;
    const storage = createMemoryStorage();
    const manager = createRefreshTokenManager({
      tokenStorage: storage,
      parseError: parseApiError,
      executeRefreshRequest: async () => {
        calls += 1;
        if (calls === 1) throw make429(header);
        return { accessToken: 'acc-ok', refreshToken: 'ref-ok' };
      },
    });

    await assert.rejects(() => manager.refreshAccessToken());
    assert.equal(calls, 1);
    assert.equal(storage.snapshot().cleared, 0);
    assert.equal(manager.getCooldownDeadlineMs(), null);

    // Subsequent user action can immediately retry
    const token = await manager.refreshAccessToken();
    assert.equal(token, 'acc-ok');
  }
});

test('HTTP 503 and network failure preserve session; HTTP 401 clears session', async () => {
  const storage503 = createMemoryStorage();
  const mgr503 = createRefreshTokenManager({
    tokenStorage: storage503,
    executeRefreshRequest: async () => {
      throw { isAxiosError: true, response: { status: 503, headers: {}, data: {} } };
    },
  });
  await assert.rejects(() => mgr503.refreshAccessToken());
  assert.equal(storage503.snapshot().cleared, 0);

  const storageNet = createMemoryStorage();
  const mgrNet = createRefreshTokenManager({
    tokenStorage: storageNet,
    executeRefreshRequest: async () => {
      const err = new Error('Network Error');
      err.code = 'ERR_NETWORK';
      throw err;
    },
  });
  await assert.rejects(() => mgrNet.refreshAccessToken());
  assert.equal(storageNet.snapshot().cleared, 0);

  const storage401 = createMemoryStorage();
  const mgr401 = createRefreshTokenManager({
    tokenStorage: storage401,
    parseError: parseApiError,
    executeRefreshRequest: async () => {
      throw {
        isAxiosError: true,
        response: {
          status: 401,
          headers: {},
          data: { code: 'REFRESH_TOKEN_INVALID', message: 'Invalid refresh token' },
        },
      };
    },
  });
  await assert.rejects(() => mgr401.refreshAccessToken());
  assert.equal(storage401.snapshot().cleared, 1);
});

test('Concurrent requests share a single refresh operation', async () => {
  let calls = 0;
  const storage = createMemoryStorage();
  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    executeRefreshRequest: async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 10));
      return { accessToken: 'shared-acc', refreshToken: 'shared-ref' };
    },
  });

  const [t1, t2, t3] = await Promise.all([
    manager.refreshAccessToken(),
    manager.refreshAccessToken(),
    manager.refreshAccessToken(),
  ]);
  assert.equal(calls, 1);
  assert.equal(t1, 'shared-acc');
  assert.equal(t2, 'shared-acc');
  assert.equal(t3, 'shared-acc');
});

test('Explicit logout / account switch during pending refresh retry cancels wait and prevents stale token save', async () => {
  const startMs = Date.now();
  let currentMs = startMs;
  const storage = createMemoryStorage();
  let calls = 0;

  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    now: () => currentMs,
    sleep: (ms, signal) =>
      new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(new Error('aborted'));
        signal?.addEventListener('abort', () => reject(new Error('aborted')), {
          once: true,
        });
        setTimeout(resolve, ms);
      }),
    executeRefreshRequest: async () => {
      calls += 1;
      throw make429('15');
    },
  });

  const pending = manager.refreshAccessToken();
  await new Promise((r) => setTimeout(r, 5));
  manager.invalidateSession();

  await assert.rejects(() => pending);
  assert.equal(calls, 1);
  assert.equal(manager.getCooldownDeadlineMs(), null);
});

test('Logout during an in-flight refresh prevents token persistence', async () => {
  const storage = createMemoryStorage();
  let resolveRefresh;
  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    executeRefreshRequest: () =>
      new Promise((resolve) => {
        resolveRefresh = resolve;
      }),
  });

  const pending = manager.refreshAccessToken();
  await new Promise((r) => setTimeout(r, 5));
  manager.invalidateSession();
  resolveRefresh({ accessToken: 'stale-acc', refreshToken: 'stale-ref' });

  await assert.rejects(() => pending);
  assert.equal(storage.snapshot().access, 'acc-1');
  assert.equal(storage.snapshot().refresh, 'ref-1');
});

test('Account switching during asynchronous token persistence skips stale user write', async () => {
  let saveUserCalls = 0;
  let resolveSaveTokens;
  const storage = {
    async getRefreshToken() {
      return 'ref-old';
    },
    saveTokens() {
      return new Promise((resolve) => {
        resolveSaveTokens = resolve;
      });
    },
    async saveUser() {
      saveUserCalls += 1;
    },
    async clearAuth() {},
  };

  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    mapUser: (u) => u,
    executeRefreshRequest: async () => ({
      accessToken: 'acc-old-2',
      refreshToken: 'ref-old-2',
      user: { id: 'old-user' },
    }),
  });

  const pending = manager.refreshAccessToken();
  await new Promise((r) => setTimeout(r, 5));
  // Account switch invalidates session while saveTokens is in flight
  manager.invalidateSession();
  resolveSaveTokens();

  await assert.rejects(() => pending);
  assert.equal(saveUserCalls, 0);
});

test('Notification deduplication: repeated 429s for same long cooldown notify only once', async () => {
  const currentMs = Date.now();
  const notifications = [];
  const storage = createMemoryStorage();

  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    now: () => currentMs,
    onLongCooldownNotify: (msg) => notifications.push(msg),
    executeRefreshRequest: async () => {
      throw make429('120');
    },
  });

  await assert.rejects(() => manager.refreshAccessToken());
  await assert.rejects(() => manager.refreshAccessToken());
  await assert.rejects(() => manager.refreshAccessToken());
  assert.equal(notifications.length, 1);
});

test('Stale 401 refresh failure after account switch does not clear new session', async () => {
  let cleared = 0;
  let rejectRefresh;
  const manager = createRefreshTokenManager({
    tokenStorage: {
      async getRefreshToken() {
        return 'ref-old';
      },
      async saveTokens() {},
      async clearAuth() {
        cleared += 1;
      },
    },
    parseError: parseApiError,
    executeRefreshRequest: () =>
      new Promise((_, reject) => {
        rejectRefresh = reject;
      }),
  });

  const pending = manager.refreshAccessToken();
  await new Promise((r) => setTimeout(r, 5));
  manager.invalidateSession();
  rejectRefresh({
    isAxiosError: true,
    response: { status: 401, headers: {}, data: { code: 'REFRESH_TOKEN_INVALID' } },
  });

  await assert.rejects(() => pending);
  assert.equal(cleared, 0);
});

function createSerializedMemoryStorage(initial = { access: 'acc-1', refresh: 'ref-1', user: { id: 'u1' } }) {
  let state = { ...initial };
  let queue = Promise.resolve();
  const serialize = (fn) => {
    const next = queue.then(fn, fn);
    queue = next.then(() => undefined, () => undefined);
    return next;
  };
  return {
    async getRefreshToken() {
      return state.refresh;
    },
    saveTokens(access, refresh, delayMs = 15) {
      return serialize(async () => {
        await new Promise((r) => setTimeout(r, delayMs));
        state.access = access;
        state.refresh = refresh;
      });
    },
    saveAuthSession(access, refresh, user) {
      return serialize(async () => {
        state = { access, refresh, user };
      });
    },
    clearAuth(delayMs = 0) {
      return serialize(async () => {
        if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
        state = { access: null, refresh: null, user: null };
      });
    },
    snapshot() {
      return { ...state };
    },
  };
}

test('Pending refresh saveTokens followed by explicit logout leaves storage empty', async () => {
  const storage = createSerializedMemoryStorage();
  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    executeRefreshRequest: async () => ({
      accessToken: 'acc-refreshed',
      refreshToken: 'ref-refreshed',
    }),
  });

  const refreshPending = manager.refreshAccessToken();
  await new Promise((r) => setTimeout(r, 5));
  manager.invalidateSession();
  const logoutPending = storage.clearAuth();

  await Promise.allSettled([refreshPending, logoutPending]);
  assert.deepEqual(storage.snapshot(), { access: null, refresh: null, user: null });
});

test('Pending refresh saveTokens followed by new account login preserves only new account', async () => {
  const storage = createSerializedMemoryStorage();
  const manager = createRefreshTokenManager({
    tokenStorage: storage,
    parseError: parseApiError,
    executeRefreshRequest: async () => ({
      accessToken: 'acc-old-refreshed',
      refreshToken: 'ref-old-refreshed',
    }),
  });

  const refreshPending = manager.refreshAccessToken();
  await new Promise((r) => setTimeout(r, 5));
  manager.invalidateSession();
  const loginPending = storage.saveAuthSession('acc-new', 'ref-new', { id: 'u2' });

  await Promise.allSettled([refreshPending, loginPending]);
  assert.deepEqual(storage.snapshot(), {
    access: 'acc-new',
    refresh: 'ref-new',
    user: { id: 'u2' },
  });
});

test('Pending clearAuth followed by new account login preserves new account', async () => {
  const storage = createSerializedMemoryStorage();
  const clearPending = storage.clearAuth(15);
  const loginPending = storage.saveAuthSession('acc-new', 'ref-new', { id: 'u2' });

  await Promise.all([clearPending, loginPending]);
  assert.deepEqual(storage.snapshot(), {
    access: 'acc-new',
    refresh: 'ref-new',
    user: { id: 'u2' },
  });
});
