import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseApiError,
  parseRetryAfter,
  parseRetryAfterFromHeaders,
  formatRetryAfterMessage,
} from '../src/utils/apiError.ts';

function makeAxiosLikeError({ status, code, message, headers }) {
  return {
    isAxiosError: true,
    response: {
      status,
      headers: headers ?? {},
      data: {
        ...(code !== undefined ? { code } : {}),
        ...(message !== undefined ? { message } : {}),
      },
    },
  };
}

test('HTTP 429 with TOO_MANY_REQUESTS preserves backend message and sets isRateLimited', () => {
  const err = makeAxiosLikeError({
    status: 429,
    code: 'TOO_MANY_REQUESTS',
    message: 'Too many login attempts.',
  });
  const parsed = parseApiError(err);
  assert.equal(parsed.isRateLimited, true);
  assert.equal(parsed.status, 429);
  assert.equal(parsed.code, 'TOO_MANY_REQUESTS');
  assert.equal(parsed.userMessage, 'Too many login attempts.');
  assert.equal(parsed.retryAfterSeconds, undefined);
});

test('HTTP 429 with unknown or missing error code still recognizes rate limit and preserves message', () => {
  const unknownCode = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'CUSTOM_RATE_LIMIT',
      message: 'Rate limit exceeded for this endpoint.',
    })
  );
  assert.equal(unknownCode.isRateLimited, true);
  assert.equal(unknownCode.userMessage, 'Rate limit exceeded for this endpoint.');

  const missingCode = parseApiError(
    makeAxiosLikeError({
      status: 429,
      message: 'Please slow down.',
    })
  );
  assert.equal(missingCode.isRateLimited, true);
  assert.equal(missingCode.userMessage, 'Please slow down.');
});

test('HTTP 429 falls back to safe generic message when backend message is missing or unsafe', () => {
  const missingMsg = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
    })
  );
  assert.equal(missingMsg.isRateLimited, true);
  assert.equal(
    missingMsg.userMessage,
    'Too many attempts. Please wait a few minutes before trying again.'
  );

  const unsafeMsg = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'java.lang.NullPointerException at com.dosth.AuthController.java:42',
    })
  );
  assert.equal(unsafeMsg.isRateLimited, true);
  assert.equal(
    unsafeMsg.userMessage,
    'Too many attempts. Please wait a few minutes before trying again.'
  );
});

test('Retry-After whole seconds formatting and minute rounding (120s, 61s, 30s)', () => {
  assert.equal(formatRetryAfterMessage(120), 'Try again in 2 min.');
  assert.equal(formatRetryAfterMessage(61), 'Try again in 2 min.');
  assert.equal(formatRetryAfterMessage(30), 'Try again in 1 min.');

  const parsed120 = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many login attempts.',
      headers: { 'Retry-After': '120' },
    })
  );
  assert.equal(parsed120.retryAfterSeconds, 120);
  assert.equal(typeof parsed120.retryAfterDeadlineMs, 'number');
  assert.equal(parsed120.userMessage, 'Too many login attempts. Try again in 2 min.');

  const parsed61 = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many login attempts.',
      headers: { 'retry-after': '61' },
    })
  );
  assert.equal(parsed61.retryAfterSeconds, 61);
  assert.equal(parsed61.userMessage, 'Too many login attempts. Try again in 2 min.');

  const parsed30 = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many login attempts.',
      headers: { 'RETRY-AFTER': '30' },
    })
  );
  assert.equal(parsed30.retryAfterSeconds, 30);
  assert.equal(parsed30.userMessage, 'Too many login attempts. Try again in 1 min.');
});

test('Retry-After HTTP-date format parses remaining duration and deadline', () => {
  const nowMs = Date.UTC(2026, 11, 29, 6, 0, 0);
  const futureDate = new Date(nowMs + 95_000).toUTCString();
  const parsed = parseRetryAfter(futureDate, nowMs);
  assert.ok(parsed);
  assert.equal(parsed.seconds, 95);
  assert.equal(parsed.deadlineMs, nowMs + 95_000);
  assert.equal(formatRetryAfterMessage(parsed.seconds), 'Try again in 2 min.');
});

test('Case-insensitive headers including Headers.get() interface', () => {
  const nowMs = 1_700_000_000_000;
  const fromMixed = parseRetryAfterFromHeaders({ 'ReTrY-aFtEr': '45' }, nowMs);
  assert.deepEqual(fromMixed, { seconds: 45, deadlineMs: nowMs + 45_000 });

  const withGet = parseRetryAfterFromHeaders(
    {
      get(name) {
        return name.toLowerCase() === 'retry-after' ? '120' : undefined;
      },
    },
    nowMs
  );
  assert.deepEqual(withGet, { seconds: 120, deadlineMs: nowMs + 120_000 });
});

test('Missing, malformed, negative, zero, and expired Retry-After values are handled safely', () => {
  const nowMs = Date.UTC(2026, 11, 29, 6, 0, 0);
  assert.equal(parseRetryAfter(undefined, nowMs), undefined);
  assert.equal(parseRetryAfter('', nowMs), undefined);
  assert.equal(parseRetryAfter('abc', nowMs), undefined);
  assert.equal(parseRetryAfter('12.5', nowMs), undefined);
  assert.equal(parseRetryAfter('0', nowMs), undefined);
  assert.equal(parseRetryAfter('-30', nowMs), undefined);
  assert.equal(parseRetryAfter(new Date(nowMs - 10_000).toUTCString(), nowMs), undefined);
  assert.equal(parseRetryAfter(new Date(nowMs).toUTCString(), nowMs), undefined);

  const parsed429 = parseApiError(
    makeAxiosLikeError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many login attempts.',
      headers: { 'Retry-After': '-10' },
    })
  );
  assert.equal(parsed429.retryAfterSeconds, undefined);
  assert.equal(parsed429.retryAfterDeadlineMs, undefined);
  assert.equal(parsed429.userMessage, 'Too many login attempts.');
});

test('HTTP 503 preserves generic service unavailable message regardless of code', () => {
  const generic503 = parseApiError(
    makeAxiosLikeError({
      status: 503,
      code: 'UPSTREAM_DOWN',
      message: 'Internal service details',
    })
  );
  assert.equal(generic503.isServerError, true);
  assert.equal(
    generic503.userMessage,
    'The service is temporarily unavailable. Please try again later.'
  );

  const requestFailed503 = parseApiError(
    makeAxiosLikeError({
      status: 503,
      code: 'REQUEST_FAILED',
      message: 'Redis down',
    })
  );
  assert.equal(requestFailed503.isServerError, true);
  assert.equal(
    requestFailed503.userMessage,
    'Security services are temporarily unavailable. Please try again shortly.'
  );
});

test('HTTP 401 preserves existing wrong-password message', () => {
  const parsed401 = parseApiError(
    makeAxiosLikeError({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Bad credentials',
    })
  );
  assert.equal(parsed401.isAuthError, true);
  assert.equal(parsed401.userMessage, 'Invalid username or password. Please try again.');
});
