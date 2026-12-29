/**
 * Returns remaining whole seconds until `deadlineMs`, or 0 if expired/unset.
 */
export function getRemainingCooldownSeconds(
  deadlineMs: number | null | undefined,
  nowMs: number = Date.now()
): number {
  if (typeof deadlineMs !== 'number' || !Number.isFinite(deadlineMs)) {
    return 0;
  }
  const diffMs = deadlineMs - nowMs;
  if (diffMs <= 0) {
    return 0;
  }
  return Math.ceil(diffMs / 1000);
}

/**
 * Formats remaining seconds as MM:SS (e.g. 899 -> "14:59", 5 -> "00:05").
 */
export function formatCooldownClock(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
