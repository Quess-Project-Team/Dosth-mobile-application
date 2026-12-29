export const OTP_UNAVAILABLE_MESSAGE =
  'Phone verification is currently unavailable. Please continue using your username and password.';

/**
 * Fail-closed guard for development-only mock OTP.
 * Always returns false in production builds or when __DEV__ is not strictly true,
 * even if EXPO_PUBLIC_ENABLE_MOCK_OTP is accidentally enabled.
 */
export function isMockOtpAllowed(
  isDev: boolean = typeof __DEV__ !== 'undefined' && __DEV__ === true,
  nodeEnv: string | undefined = typeof process !== 'undefined'
    ? process.env?.NODE_ENV
    : undefined,
  explicitFlag: string | undefined = typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_ENABLE_MOCK_OTP
    : undefined
): boolean {
  if (isDev !== true || nodeEnv === 'production') {
    return false;
  }
  return explicitFlag === 'true';
}
