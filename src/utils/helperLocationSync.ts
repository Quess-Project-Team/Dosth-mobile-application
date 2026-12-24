import type { HelperAvailability, HelperLocationRequest } from '../types/helper';
import { parseApiError } from './apiError.ts';

export function isStaleLocation400Error(error: unknown): boolean {
  const parsed = parseApiError(error);
  return parsed.status === 400 && parsed.code === 'STALE_LOCATION';
}

export async function sendLocationWithStaleRetry(
  acquireLocation: () => Promise<HelperLocationRequest>,
  submitLocation: (payload: HelperLocationRequest) => Promise<HelperAvailability>,
  shouldContinue: () => boolean = () => true
): Promise<{ availability: HelperAvailability; location: HelperLocationRequest } | null> {
  const firstLocation = await acquireLocation();
  if (!shouldContinue()) return null;

  try {
    const availability = await submitLocation(firstLocation);
    return { availability, location: firstLocation };
  } catch (error) {
    if (!isStaleLocation400Error(error) || !shouldContinue()) {
      throw error;
    }

    const freshLocation = await acquireLocation();
    if (!shouldContinue()) return null;

    const availability = await submitLocation(freshLocation);
    return { availability, location: freshLocation };
  }
}
