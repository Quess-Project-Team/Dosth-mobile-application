/** Shared by the customer and helper job screens so both show the same time. */
export function formatElapsed(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
}

/** Whole minutes since the job started. Read from the clock, so it cannot drift. */
export function getElapsedMinutes(startedAtMs: number, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - startedAtMs) / 60000));
}

/**
 * The amount the backend reports for a booking: the bill once there is one,
 * otherwise the booking estimate. Never worked out from the time on the phone.
 */
export function getBookingAmount(
  booking: unknown
): { amount: number; isBilled: boolean } | null {
  const item = (booking && typeof booking === 'object' ? booking : {}) as Record<string, any>;

  const billed = item.billing_summary?.totalAmount ?? item.recorded_bill?.totalAmount;
  const value =
    billed ??
    item.price_preview?.gross_amount ??
    item.price_preview?.estimate_amount ??
    item.estimate_amount ??
    item.estimateAmount;

  const amount = Number(value ?? NaN);
  return Number.isFinite(amount) && amount >= 0
    ? { amount, isBilled: billed != null }
    : null;
}
