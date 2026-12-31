/**
 * The backend stores dated availability windows, not a weekly pattern. These helpers
 * turn "working days and hours" (India time) into windows and read them back.
 */
import type { HelperAvailabilityWindow, HelperJobOffer } from '../types/helper';
import type { ServiceArea } from '../types/scheduled';

export const PREFERENCE_ZONE = 'Asia/Kolkata';
export const WINDOW_HORIZON_DAYS = 28;
export const RENEW_WHEN_DAYS_LEFT = 14;
export const SCHEDULED_POPUP_SECONDS = 30;
export const RADIUS_OPTIONS_KM = [3, 5, 10];

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const IST_OFFSET = 330 * MINUTE;

export type WeeklyPattern = {
  /** 0 is Sunday. */
  days: number[];
  from: string;
  until: string;
};

export const DEFAULT_PATTERN: WeeklyPattern = {
  days: [1, 2, 3, 4, 5, 6],
  from: '09:00',
  until: '18:00',
};

/** An India wall-clock view of an instant: read it with the getUTC methods. */
const toIndia = (ms: number) => new Date(ms + IST_OFFSET);
const indiaTime = (iso: string) => toIndia(Date.parse(iso)).toISOString().slice(11, 16);
const indiaWeekday = (iso: string) => toIndia(Date.parse(iso)).getUTCDay();

export function getPatternError(pattern: WeeklyPattern): string | null {
  if (pattern.days.length === 0) return 'Choose at least one working day.';
  if (pattern.until <= pattern.from) return '"Until" must be later than "From".';
  return null;
}

export function buildWeeklyWindows(
  pattern: WeeklyPattern,
  nowMs: number,
  horizonDays: number = WINDOW_HORIZON_DAYS
): HelperAvailabilityWindow[] {
  const windows: HelperAvailabilityWindow[] = [];
  // If today's shift has already begun, start its window at the next quarter hour.
  const earliest = Math.ceil((nowMs + MINUTE) / (15 * MINUTE)) * 15 * MINUTE;
  for (let offset = 0; offset < horizonDays; offset++) {
    const day = toIndia(nowMs + offset * DAY);
    if (!pattern.days.includes(day.getUTCDay())) continue;
    const date = day.toISOString().slice(0, 10);
    const start = Math.max(Date.parse(`${date}T${pattern.from}:00+05:30`), earliest);
    const end = Date.parse(`${date}T${pattern.until}:00+05:30`);
    if (!(start < end)) continue;
    windows.push({
      starts_at: new Date(start).toISOString(),
      ends_at: new Date(end).toISOString(),
      zone_id: PREFERENCE_ZONE,
    });
  }
  return windows;
}

export function getFutureWindows(
  windows: readonly HelperAvailabilityWindow[],
  nowMs: number
): HelperAvailabilityWindow[] {
  return windows
    .filter((window) => Date.parse(window.ends_at) > nowMs)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
}

/** The weekly pattern behind the saved windows, using their most common times. */
export function readWeeklyPattern(
  windows: readonly HelperAvailabilityWindow[],
  nowMs: number
): WeeklyPattern | null {
  const future = getFutureWindows(windows, nowMs);
  if (future.length === 0) return null;
  const counts = new Map<string, number>();
  for (const window of future) {
    const key = `${indiaTime(window.starts_at)}|${indiaTime(window.ends_at)}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const [from, until] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0].split('|');
  const days = [...new Set(future.map((window) => indiaWeekday(window.starts_at)))].sort();
  return { days, from, until };
}

/** True when the windows are exactly one weekly pattern, as saved by this app. */
export function isWeeklySchedule(
  windows: readonly HelperAvailabilityWindow[],
  nowMs: number
): boolean {
  const future = getFutureWindows(windows, nowMs);
  const pattern = readWeeklyPattern(future, nowMs);
  if (!pattern || future.length < 2) return false;
  const first = Date.parse(future[0].ends_at);
  const last = Date.parse(future[future.length - 1].ends_at);
  if (last - first < 6 * DAY) return false;
  const expected = buildWeeklyWindows(pattern, nowMs, Math.ceil((last - nowMs) / DAY) + 1)
    .map((window) => Date.parse(window.ends_at))
    .filter((end) => end <= last);
  return (
    expected.length === future.length &&
    future.every((window, index) => Date.parse(window.ends_at) === expected[index])
  );
}

/** Fresh windows when a weekly schedule is about to run out, otherwise null. */
export function getRenewedWindows(
  windows: readonly HelperAvailabilityWindow[],
  nowMs: number
): HelperAvailabilityWindow[] | null {
  if (!isWeeklySchedule(windows, nowMs)) return null;
  const future = getFutureWindows(windows, nowMs);
  const last = Date.parse(future[future.length - 1].ends_at);
  if (last - nowMs > RENEW_WHEN_DAYS_LEFT * DAY) return null;
  return buildWeeklyWindows(readWeeklyPattern(future, nowMs)!, nowMs);
}

export function getActiveArea(areas: readonly ServiceArea[], nowMs: number): ServiceArea | null {
  return (
    areas.find(
      (area) => area.active && (!area.valid_until || Date.parse(area.valid_until) > nowMs)
    ) ?? null
  );
}

/** Scheduling works only with future working time and an area to work in. */
export function isSchedulingActive(
  preferences: { windows: HelperAvailabilityWindow[]; availability_configured: boolean },
  areas: readonly ServiceArea[],
  nowMs: number
): boolean {
  return (
    preferences.availability_configured &&
    getFutureWindows(preferences.windows, nowMs).length > 0 &&
    getActiveArea(areas, nowMs) !== null
  );
}

export function getOpenScheduledOffers(offers: readonly HelperJobOffer[]): HelperJobOffer[] {
  return offers.filter(
    (offer) =>
      offer.future_commitment_required === true &&
      (offer.status === 'PENDING' || offer.status === 'OFFERED') &&
      offer.expires_in_seconds > 0
  );
}

/**
 * The scheduled request to pop up. Each one is shown for 30 seconds in total; after that
 * it stays in the Offers list until the server expires it.
 */
export function selectScheduledPopup(
  offers: readonly HelperJobOffer[],
  firstShown: Map<number, number>,
  nowMs: number
): { offer: HelperJobOffer; seconds: number } | null {
  const limit = SCHEDULED_POPUP_SECONDS * 1000;
  const open = getOpenScheduledOffers(offers);
  const offer =
    open.find((o) => firstShown.has(o.id) && nowMs - firstShown.get(o.id)! < limit) ??
    open.find((o) => !firstShown.has(o.id));
  if (!offer) return null;
  if (!firstShown.has(offer.id)) firstShown.set(offer.id, nowMs);
  const left = (limit - (nowMs - firstShown.get(offer.id)!)) / 1000;
  return { offer, seconds: Math.ceil(Math.min(left, offer.expires_in_seconds)) };
}
