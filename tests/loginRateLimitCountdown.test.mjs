import test from 'node:test';
import assert from 'node:assert/strict';
import { parseApiError } from '../src/utils/apiError.ts';
import {
  formatCooldownClock,
  getRemainingCooldownSeconds,
} from '../src/utils/rateLimitCountdown.ts';

function make429Error({ message, retryAfter }) {
  return {
    isAxiosError: true,
    response: {
      status: 429,
      headers: retryAfter !== undefined ? { 'Retry-After': retryAfter } : {},
      data: {
        code: 'TOO_MANY_REQUESTS',
        ...(message !== undefined ? { message } : {}),
      },
    },
  };
}

test('formatCooldownClock formats MM:SS including 14:59, 01:00, and 00:05', () => {
  assert.equal(formatCooldownClock(899), '14:59');
  assert.equal(formatCooldownClock(60), '01:00');
  assert.equal(formatCooldownClock(5), '00:05');
  assert.equal(formatCooldownClock(0), '00:00');
  assert.equal(formatCooldownClock(-10), '00:00');
});

test('Customer and Helper HTTP 429 with Retry-After initializes deadline-based countdown and preserves message', () => {
  const beforeMs = Date.now();
  const parsed = parseApiError(
    make429Error({
      message: 'Too many login attempts.',
      retryAfter: '899',
    })
  );
  const afterMs = Date.now();

  assert.equal(parsed.isRateLimited, true);
  assert.equal(parsed.userMessage, 'Too many login attempts. Try again in 15 min.');
  assert.ok(typeof parsed.retryAfterDeadlineMs === 'number');
  assert.ok(parsed.retryAfterDeadlineMs >= beforeMs + 899_000);
  assert.ok(parsed.retryAfterDeadlineMs <= afterMs + 899_000);

  const remaining = getRemainingCooldownSeconds(parsed.retryAfterDeadlineMs, beforeMs);
  assert.ok(remaining >= 899);
  assert.equal(formatCooldownClock(899), '14:59');
});

test('Missing or invalid Retry-After does not create an artificial countdown', () => {
  const missing = parseApiError(
    make429Error({
      message: 'Too many login attempts.',
    })
  );
  assert.equal(missing.isRateLimited, true);
  assert.equal(missing.retryAfterDeadlineMs, undefined);
  assert.equal(missing.userMessage, 'Too many login attempts.');
  assert.equal(getRemainingCooldownSeconds(missing.retryAfterDeadlineMs), 0);

  const invalid = parseApiError(
    make429Error({
      message: 'Too many login attempts.',
      retryAfter: 'not-a-number',
    })
  );
  assert.equal(invalid.isRateLimited, true);
  assert.equal(invalid.retryAfterDeadlineMs, undefined);
  assert.equal(getRemainingCooldownSeconds(invalid.retryAfterDeadlineMs), 0);
});

test('Deadline-based countdown stays accurate after backgrounding and expires cleanly', () => {
  const startMs = 1_700_000_000_000;
  const deadlineMs = startMs + 120_000;

  assert.equal(getRemainingCooldownSeconds(deadlineMs, startMs), 120);
  assert.equal(formatCooldownClock(120), '02:00');

  // Simulate 75 seconds elapsed while app was backgrounded
  assert.equal(getRemainingCooldownSeconds(deadlineMs, startMs + 75_000), 45);
  assert.equal(formatCooldownClock(45), '00:45');

  // Simulate expiration
  assert.equal(getRemainingCooldownSeconds(deadlineMs, deadlineMs), 0);
  assert.equal(getRemainingCooldownSeconds(deadlineMs, deadlineMs + 5_000), 0);
});

test('HTTP 401 and 503 remain unaffected by rate-limit countdown logic', () => {
  const err401 = parseApiError({
    isAxiosError: true,
    response: {
      status: 401,
      headers: {},
      data: { code: 'INVALID_CREDENTIALS', message: 'Bad credentials' },
    },
  });
  assert.equal(err401.isRateLimited, false);
  assert.equal(err401.retryAfterDeadlineMs, undefined);
  assert.equal(err401.userMessage, 'Invalid username or password. Please try again.');

  const err503 = parseApiError({
    isAxiosError: true,
    response: {
      status: 503,
      headers: {},
      data: { code: 'SERVICE_UNAVAILABLE', message: 'Internal' },
    },
  });
  assert.equal(err503.isRateLimited, false);
  assert.equal(err503.retryAfterDeadlineMs, undefined);
  assert.equal(
    err503.userMessage,
    'The service is temporarily unavailable. Please try again later.'
  );
});
