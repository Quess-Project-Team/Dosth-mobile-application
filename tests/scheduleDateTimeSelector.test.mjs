import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildScheduleDateOptions,
  buildScheduleTimeOptions,
  format12HourTime,
  formatScheduleSummary,
  parseTimeParts,
  to24HourTime,
} from '../src/utils/scheduleDateTime.ts';

test('buildScheduleDateOptions generates today through MAX_SCHEDULE_DAYS', () => {
  const nowMs = new Date(2026, 11, 29, 10, 0, 0).getTime();
  const dates = buildScheduleDateOptions(nowMs, 2);
  assert.equal(dates.length, 3);
  assert.equal(dates[0].dateStr, '2026-12-29');
  assert.equal(dates[1].dateStr, '2026-12-30');
  assert.equal(dates[2].dateStr, '2026-12-31');
});

test('buildScheduleTimeOptions disables past slots on today and enables future slots', () => {
  const nowMs = new Date(2026, 11, 29, 10, 0, 0).getTime();
  const slots = buildScheduleTimeOptions('2026-12-29', nowMs);
  assert.equal(slots.length, 48);

  const pastSlot = slots.find((s) => s.timeStr === '09:30');
  const futureSlot = slots.find((s) => s.timeStr === '14:00');
  assert.equal(pastSlot?.disabled, true);
  assert.equal(futureSlot?.disabled, false);
});

test('formatScheduleSummary formats readable date and 12-hour time', () => {
  const summary = formatScheduleSummary('2026-12-29', '18:30');
  assert.ok(summary.includes('6:30 PM'));
  assert.equal(formatScheduleSummary('', ''), 'Select a date and time below');
});

test('parseTimeParts and to24HourTime handle midnight, noon, and AM/PM conversion', () => {
  assert.deepEqual(parseTimeParts('00:05'), { hour12: 12, minute: 5, period: 'AM' });
  assert.deepEqual(parseTimeParts('12:30'), { hour12: 12, minute: 30, period: 'PM' });
  assert.deepEqual(parseTimeParts('18:45'), { hour12: 6, minute: 45, period: 'PM' });

  assert.equal(to24HourTime(12, 5, 'AM'), '00:05');
  assert.equal(to24HourTime(12, 30, 'PM'), '12:30');
  assert.equal(to24HourTime(6, 45, 'PM'), '18:45');
  assert.equal(format12HourTime('00:05'), '12:05 AM');
  assert.equal(format12HourTime(''), 'Select time');
});
