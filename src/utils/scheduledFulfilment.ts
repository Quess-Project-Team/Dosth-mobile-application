import type { ServiceAreaInput } from '../types/scheduled';

export const MIN_SCHEDULE_LEAD_MINUTES = 60;
export const MAX_SCHEDULE_DAYS = 7;
/** Default reminder time before service; from then on the helper works the job from Home. */
export const SERVICE_DUE_MINUTES = 60;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export type ScheduleWindow = { minLeadMs: number; maxAheadMs: number };

export const DEFAULT_SCHEDULE_WINDOW: ScheduleWindow = {
  minLeadMs: MIN_SCHEDULE_LEAD_MINUTES * MINUTE,
  maxAheadMs: MAX_SCHEDULE_DAYS * DAY,
};

/** The window the backend sends in form-config, or the defaults when it sends none. */
export function getScheduleWindow(
  scheduling?: { minimum_advance_seconds?: number; horizon_seconds?: number } | null
): ScheduleWindow {
  const toMs = (seconds: number | undefined, fallback: number) =>
    typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0
      ? seconds * 1000
      : fallback;
  return {
    minLeadMs: toMs(scheduling?.minimum_advance_seconds, DEFAULT_SCHEDULE_WINDOW.minLeadMs),
    maxAheadMs: toMs(scheduling?.horizon_seconds, DEFAULT_SCHEDULE_WINDOW.maxAheadMs),
  };
}

export function formatDuration(ms: number): string {
  const count = (value: number, unit: string) => `${value} ${unit}${value === 1 ? '' : 's'}`;
  if (ms % DAY === 0 && ms >= 2 * DAY) return count(ms / DAY, 'day');
  if (ms % (60 * MINUTE) === 0) return count(ms / (60 * MINUTE), 'hour');
  return count(Math.round(ms / MINUTE), 'minute');
}

/** Message for a requested service time outside the allowed window, or null if it is fine. */
export function getScheduleTimeError(
  scheduledAtMs: number,
  nowMs: number,
  window: ScheduleWindow = DEFAULT_SCHEDULE_WINDOW
): string | null {
  if (scheduledAtMs - nowMs < window.minLeadMs) {
    return `Choose a time at least ${formatDuration(window.minLeadMs)} from now.`;
  }
  if (scheduledAtMs - nowMs > window.maxAheadMs) {
    return `Choose a time within the next ${formatDuration(window.maxAheadMs)}.`;
  }
  return null;
}

/** UTC ISO time for a chosen local date and time, or null while it is missing or not allowed. */
export function getChosenScheduleIso(
  date: string,
  time: string,
  nowMs: number,
  window: ScheduleWindow = DEFAULT_SCHEDULE_WINDOW
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const chosen = new Date(`${date}T${time}:00`);
  if (Number.isNaN(chosen.getTime()) || getScheduleTimeError(chosen.getTime(), nowMs, window)) {
    return null;
  }
  return chosen.toISOString();
}

/** A future booking does not need the helper to be online at this moment. */
export function isHelperSelectable(
  helper: { availableNow: boolean; directBookingEligible: boolean },
  scheduled: boolean
): boolean {
  return helper.directBookingEligible && (scheduled || helper.availableNow);
}

const DIRECT_SCHEDULED_MESSAGES: Record<string, string> = {
  HELPER_UNAVAILABLE: 'This helper is not free at that time. Choose another time or helper.',
  HELPER_OUT_OF_COVERAGE: 'This helper does not cover this address at that time.',
  DIRECT_DURATION_UNAVAILABLE: 'This helper cannot do that duration. Change the duration or time.',
  DIRECT_HELPER_INELIGIBLE: 'This helper cannot take direct bookings right now.',
  DIRECT_TASK_NOT_ELIGIBLE: 'This helper cannot be scheduled for this service.',
  DIRECT_DISPATCH_UNAVAILABLE: 'Booking a specific helper is not switched on yet.',
};

export function getDirectScheduledErrorMessage(error: {
  code?: string;
  userMessage: string;
}): string {
  return (error.code && DIRECT_SCHEDULED_MESSAGES[error.code]) || getScheduledErrorMessage(error);
}

const ERROR_MESSAGES: Record<string, string> = {
  SCHEDULED_TIME_TOO_SOON: 'Choose a time at least 1 hour from now.',
  SCHEDULED_TIME_TOO_FAR: 'Choose a time within the next 7 days.',
  SCHEDULED_TIME_REQUIRED: 'Choose a date and time for your booking.',
  JOB_OFFER_NOT_FOUND: 'This offer is no longer available to you.',
  SCHEDULED_CAPACITY_UNAVAILABLE: 'That time slot is full. Please choose a different time.',
  QUOTE_STALE: 'The price or availability changed. Review the new quote and confirm again.',
  QUOTE_EXPIRED: 'Your quote expired. Review the new quote and confirm again.',
  SCHEDULED_FULFILMENT_NOT_ENABLED: 'Scheduled jobs are not switched on yet.',
  SCHEDULED_SERVICE_NOT_DUE: 'It is too early to start this scheduled job.',
  STALE_ASSIGNMENT: 'This assignment has changed. The latest details are shown.',
  SCHEDULED_ASSIGNMENT_UNAVAILABLE: 'This assignment is no longer yours.',
  RECONFIRMATION_DEADLINE_PASSED: 'The time to reconfirm this job has passed.',
  RECONFIRMATION_ALREADY_RECORDED: 'Your answer for this job was already recorded.',
  SERVICE_AREA_CONFLICT:
    'Not saved. An accepted job depends on your current coverage, so it was kept.',
  INVALID_SERVICE_AREAS: 'Check the area centre, radius and dates, then save again.',
};

export function getScheduledErrorMessage(error: {
  code?: string;
  userMessage: string;
}): string {
  return (error.code && ERROR_MESSAGES[error.code]) || error.userMessage;
}

/** True when the backend does not offer SSFE, so callers should keep the older behaviour. */
export function isScheduledUnavailable(error: { status?: number; code?: string }): boolean {
  return (
    error.status === 404 ||
    error.code === 'SCHEDULED_FULFILMENT_NOT_ENABLED' ||
    error.code === 'NOT_A_SCHEDULED_BOOKING'
  );
}

const PROGRESS: Record<string, { label: string; step: number; ended?: boolean }> = {
  REQUEST_RECORDED: { label: 'Request received', step: 1 },
  ADVANCE_ASSIGNMENT_PENDING: { label: 'Finding a helper in advance', step: 1 },
  HELPER_COMMITTED: { label: 'Helper accepted', step: 2 },
  HELPER_RECONFIRMED: { label: 'Helper reconfirmed', step: 3 },
  REPLACEMENT_IN_PROGRESS: { label: 'We are arranging another helper', step: 1 },
  EN_ROUTE: { label: 'Helper is on the way', step: 4 },
  SERVICE_STARTED: { label: 'Service in progress', step: 4 },
  UNABLE_TO_FULFIL: { label: 'We could not arrange this booking', step: 0, ended: true },
  COMPLETED: { label: 'Completed', step: 4, ended: true },
  CANCELLED: { label: 'Cancelled', step: 0, ended: true },
};

export const PROGRESS_STEPS = [
  'Request received',
  'Helper committed',
  'Reconfirmation',
  'Final readiness',
];

/** Presentation of a progress status. Unknown values stay neutral. */
export function getScheduledProgress(status: string | null | undefined) {
  return (status && PROGRESS[status]) || { label: 'Status being updated', step: 1 };
}

/**
 * A scheduled job accepted for later, which must not take over the helper's Home screen.
 * Only applies when the backend sends SSFE progress for the booking.
 */
export function isFutureCommitment(
  booking: {
    status?: string;
    scheduled_at?: string | null;
    scheduled_fulfilment?: { scheduled_at?: string | null } | null;
  },
  nowMs: number
): boolean {
  if (!booking.scheduled_fulfilment) return false;
  if (['EN_ROUTE', 'ARRIVED', 'STARTED'].includes(booking.status ?? '')) return false;
  const at = Date.parse(booking.scheduled_fulfilment.scheduled_at ?? booking.scheduled_at ?? '');
  return Number.isFinite(at) && at - nowMs > SERVICE_DUE_MINUTES * MINUTE;
}

export function needsReconfirmation(status: string | null | undefined): boolean {
  return status !== 'CONFIRMED' && status !== 'UNAVAILABLE';
}

/** Seconds left on an offer, measured against the server's clock rather than the phone's. */
export function getOfferSecondsLeft(
  offer: { expires_at: string; server_time: string },
  fetchedAtMs: number,
  nowMs: number
): number {
  const left =
    Date.parse(offer.expires_at) - Date.parse(offer.server_time) - (nowMs - fetchedAtMs);
  return Number.isFinite(left) ? Math.max(0, Math.ceil(left / 1000)) : 0;
}

export function formatCountdown(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}:${rest}`;
}

/** Turns an India (Asia/Kolkata) date and time into UTC ISO, or null if it is not real. */
export function indiaDateTimeToIso(date: string, time: string): string | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const t = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!d || !t) return null;
  const parsed = new Date(`${d[0]}T${t[0]}:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return null;
  // Reject dates such as 31 February, which Date would roll into March.
  const india = new Date(parsed.getTime() + 330 * MINUTE);
  return india.toISOString().startsWith(`${d[0]}T${t[0]}`) ? parsed.toISOString() : null;
}

export function getServiceAreaError(area: ServiceAreaInput): string | null {
  if (!Number.isFinite(area.latitude) || Math.abs(area.latitude) > 90) {
    return 'Latitude must be between -90 and 90.';
  }
  if (!Number.isFinite(area.longitude) || Math.abs(area.longitude) > 180) {
    return 'Longitude must be between -180 and 180.';
  }
  if (
    !Number.isFinite(area.radius_meters) ||
    area.radius_meters < 250 ||
    area.radius_meters > 100_000
  ) {
    return 'Radius must be between 0.25 km and 100 km.';
  }
  return null;
}

/** A booking for later that has no live search or journey to show yet. */
export function isAwaitingScheduledTime(
  booking: { bookingType?: string; scheduledAt?: string | null; status?: string },
  nowMs: number = Date.now()
): boolean {
  return (
    booking.bookingType === 'SCHEDULED' &&
    Date.parse(booking.scheduledAt ?? '') > nowMs &&
    !['EN_ROUTE', 'ARRIVED', 'STARTED', 'COMPLETED', 'PAID'].includes(booking.status ?? '')
  );
}
