export const DEFAULT_MAX_SCHEDULE_DAYS = 7;

export interface ScheduleDateOption {
  dateStr: string; // YYYY-MM-DD
  weekday: string; // e.g. Mon
  day: string; // e.g. 29
  month: string; // e.g. Dec
}

export interface ScheduleTimeOption {
  timeStr: string; // HH:mm
  label: string; // e.g. 6:30 PM
  disabled: boolean;
}

export function buildScheduleDateOptions(
  nowMs: number = Date.now(),
  maxDays: number = DEFAULT_MAX_SCHEDULE_DAYS
): ScheduleDateOption[] {
  const options: ScheduleDateOption[] = [];
  const start = new Date(nowMs);
  start.setHours(0, 0, 0, 0);

  for (let i = 0; i <= maxDays; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dayNum = String(d.getDate()).padStart(2, '0');
    options.push({
      dateStr: `${y}-${m}-${dayNum}`,
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      day: String(d.getDate()),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return options;
}

export function buildScheduleTimeOptions(
  selectedDate: string,
  nowMs: number = Date.now(),
  isSlotDisabled: (slotMs: number, currentMs: number) => boolean = (
    slotMs,
    currentMs
  ) => slotMs < currentMs + 15 * 60 * 1000
): ScheduleTimeOption[] {
  const options: ScheduleTimeOption[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (const minute of [0, 30]) {
      const hh = String(hour).padStart(2, '0');
      const mm = String(minute).padStart(2, '0');
      const timeStr = `${hh}:${mm}`;

      let disabled = false;
      if (selectedDate) {
        const slotDate = new Date(`${selectedDate}T${timeStr}:00`);
        if (!Number.isNaN(slotDate.getTime())) {
          disabled = isSlotDisabled(slotDate.getTime(), nowMs);
        }
      }

      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 === 0 ? 12 : hour % 12;
      const label = `${displayHour}:${mm} ${period}`;

      options.push({ timeStr, label, disabled });
    }
  }
  return options;
}

export function formatScheduleSummary(
  selectedDate: string,
  selectedTime: string
): string {
  if (!selectedDate && !selectedTime) {
    return 'Select a date and time below';
  }
  if (!selectedDate) {
    return `Time: ${selectedTime} • Select a date`;
  }
  const d = new Date(`${selectedDate}T00:00:00`);
  const dateLabel = Number.isNaN(d.getTime())
    ? selectedDate
    : d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
  if (!selectedTime) {
    return `${dateLabel} • Select a time`;
  }
  const [hh, mm] = selectedTime.split(':').map(Number);
  if (Number.isFinite(hh) && Number.isFinite(mm)) {
    const period = hh >= 12 ? 'PM' : 'AM';
    const displayHour = hh % 12 === 0 ? 12 : hh % 12;
    return `${dateLabel} • ${displayHour}:${String(mm).padStart(2, '0')} ${period}`;
  }
  return `${dateLabel} • ${selectedTime}`;
}

export type TimePeriod = 'AM' | 'PM';

export interface ParsedTimeParts {
  hour12: number;
  minute: number;
  period: TimePeriod;
}

export function parseTimeParts(timeStr: string): ParsedTimeParts {
  const [hhRaw, mmRaw] = timeStr.split(':').map(Number);
  const hh = Number.isFinite(hhRaw) && hhRaw >= 0 && hhRaw <= 23 ? hhRaw : 9;
  const mm = Number.isFinite(mmRaw) && mmRaw >= 0 && mmRaw <= 59 ? mmRaw : 0;
  const period: TimePeriod = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return { hour12, minute: mm, period };
}

export function to24HourTime(
  hour12: number,
  minute: number,
  period: TimePeriod
): string {
  const safeHour12 = Math.min(12, Math.max(1, Math.floor(hour12)));
  const safeMinute = Math.min(59, Math.max(0, Math.floor(minute)));
  let hour24 = safeHour12 % 12;
  if (period === 'PM') {
    hour24 += 12;
  }
  return `${String(hour24).padStart(2, '0')}:${String(safeMinute).padStart(2, '0')}`;
}

export function format12HourTime(timeStr: string): string {
  if (!timeStr) return 'Select time';
  const [hh, mm] = timeStr.split(':').map(Number);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return timeStr;
  const period = hh >= 12 ? 'PM' : 'AM';
  const displayHour = hh % 12 === 0 ? 12 : hh % 12;
  return `${displayHour}:${String(mm).padStart(2, '0')} ${period}`;
}
