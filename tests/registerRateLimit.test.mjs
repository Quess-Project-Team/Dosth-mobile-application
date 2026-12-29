import test from 'node:test';
import assert from 'node:assert/strict';
import { parseApiError } from '../src/utils/apiError.ts';

function makeRegistrationError({ status, code, message, headers }) {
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

test('Customer and Helper registration HTTP 429 with TOO_MANY_REQUESTS and Retry-After preserves message and formats minutes', () => {
  const parsed = parseApiError(
    makeRegistrationError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many registration attempts. Try again later.',
      headers: { 'Retry-After': '3600' },
    })
  );

  assert.equal(parsed.isRateLimited, true);
  assert.equal(parsed.status, 429);
  assert.equal(parsed.retryAfterSeconds, 3600);
  assert.equal(
    parsed.userMessage,
    'Too many registration attempts. Try again later. Try again in 60 min.'
  );
});

test('Registration HTTP 429 with unknown or missing error code still sets isRateLimited', () => {
  const unknownCode = parseApiError(
    makeRegistrationError({
      status: 429,
      code: 'REG_THROTTLED',
      message: 'Too many signups from this IP.',
      headers: { 'retry-after': '120' },
    })
  );
  assert.equal(unknownCode.isRateLimited, true);
  assert.equal(
    unknownCode.userMessage,
    'Too many signups from this IP. Try again in 2 min.'
  );

  const missingCode = parseApiError(
    makeRegistrationError({
      status: 429,
      message: 'Please wait before registering again.',
    })
  );
  assert.equal(missingCode.isRateLimited, true);
  assert.equal(missingCode.retryAfterSeconds, undefined);
  assert.equal(missingCode.userMessage, 'Please wait before registering again.');
});

test('Registration HTTP 429 with missing or invalid Retry-After displays only backend message', () => {
  const invalidHeader = parseApiError(
    makeRegistrationError({
      status: 429,
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many registration attempts. Try again later.',
      headers: { 'Retry-After': 'invalid' },
    })
  );
  assert.equal(invalidHeader.isRateLimited, true);
  assert.equal(invalidHeader.retryAfterSeconds, undefined);
  assert.equal(
    invalidHeader.userMessage,
    'Too many registration attempts. Try again later.'
  );
});

test('Registration HTTP 400, 409, and 503 error handling remains preserved', () => {
  const err400 = parseApiError(
    makeRegistrationError({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Invalid registration input.',
    })
  );
  assert.equal(err400.isValidationError, true);
  assert.equal(err400.isRateLimited, false);

  const err409 = parseApiError(
    makeRegistrationError({
      status: 409,
      code: 'USERNAME_TAKEN',
      message: 'Username taken',
    })
  );
  assert.equal(err409.isConflict, true);
  assert.equal(
    err409.userMessage,
    'This username is already taken. Please choose another.'
  );

  const err503 = parseApiError(
    makeRegistrationError({
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      message: 'Internal error',
    })
  );
  assert.equal(err503.isServerError, true);
  assert.equal(
    err503.userMessage,
    'The service is temporarily unavailable. Please try again later.'
  );
});
