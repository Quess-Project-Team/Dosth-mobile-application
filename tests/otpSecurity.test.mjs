import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isMockOtpAllowed,
  OTP_UNAVAILABLE_MESSAGE,
} from '../src/utils/otpSecurity.ts';

test('isMockOtpAllowed fails closed in production even when EXPO_PUBLIC_ENABLE_MOCK_OTP is true', () => {
  assert.equal(isMockOtpAllowed(false, 'production', 'true'), false);
  assert.equal(isMockOtpAllowed(false, 'development', 'true'), false);
  assert.equal(isMockOtpAllowed(true, 'production', 'true'), false);
});

test('isMockOtpAllowed fails closed when __DEV__ is false or indeterminate', () => {
  assert.equal(isMockOtpAllowed(false, undefined, 'true'), false);
  assert.equal(isMockOtpAllowed(undefined, undefined, 'true'), false);
});

test('isMockOtpAllowed allows mock OTP only in explicit development mode', () => {
  assert.equal(isMockOtpAllowed(true, 'development', undefined), false);
  assert.equal(isMockOtpAllowed(true, 'development', 'false'), false);
  assert.equal(isMockOtpAllowed(true, 'development', 'true'), true);
});

test('OTP_UNAVAILABLE_MESSAGE matches approved user guidance', () => {
  assert.equal(
    OTP_UNAVAILABLE_MESSAGE,
    'Phone verification is currently unavailable. Please continue using your username and password.'
  );
});
