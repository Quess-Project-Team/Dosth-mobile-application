import test from 'node:test';
import assert from 'node:assert/strict';

import * as p from '../src/utils/workPreferences.ts';

// Thursday 31 December 2026, 08:00 in India.
const NOW = Date.parse('2026-12-31T02:30:00Z');
const DAY = 86400000;
const pattern = { days: [1, 2, 3, 4, 5, 6], from: '09:00', until: '18:00' };

test('working days and hours become India-time windows for four weeks', () => {
  const windows = p.buildWeeklyWindows(pattern, NOW);
  assert.equal(windows.length, 24);
  assert.equal(windows[0].starts_at, '2026-12-31T03:30:00.000Z');
  assert.equal(windows[0].ends_at, '2026-12-31T12:30:00.000Z');
  assert.deepEqual(p.readWeeklyPattern(windows, NOW), pattern);
});

test('a shift already under way starts from now and keeps the saved hours', () => {
  const later = Date.parse('2026-12-31T06:00:00Z');
  const windows = p.buildWeeklyWindows(pattern, later);
  assert.ok(Date.parse(windows[0].starts_at) > later);
  assert.deepEqual(p.readWeeklyPattern(windows, later), pattern);
});

test('a weekly schedule is renewed only when it is running out', () => {
  const windows = p.buildWeeklyWindows(pattern, NOW);
  assert.equal(p.getRenewedWindows(windows, NOW), null);
  const renewed = p.getRenewedWindows(windows, NOW + 20 * DAY);
  assert.ok(renewed.length >= 23);
  const oneDay = p.buildWeeklyWindows({ ...pattern, days: [1] }, NOW);
  assert.ok(p.getRenewedWindows(oneDay, NOW + 12 * DAY));
});

test('individually added times are never turned into a weekly schedule', () => {
  const custom = [
    { starts_at: '2027-01-02T03:30:00Z', ends_at: '2027-01-02T12:30:00Z', zone_id: 'Asia/Kolkata' },
    { starts_at: '2027-01-05T05:30:00Z', ends_at: '2027-01-05T08:30:00Z', zone_id: 'Asia/Kolkata' },
  ];
  assert.equal(p.getRenewedWindows(custom, NOW), null);
});

test('scheduling is active only with future times and an active area', () => {
  const windows = p.buildWeeklyWindows(pattern, NOW);
  const area = { active: true, valid_until: null };
  const set = { windows, availability_configured: true };
  assert.equal(p.isSchedulingActive(set, [area], NOW), true);
  assert.equal(p.isSchedulingActive(set, [], NOW), false);
  assert.equal(p.isSchedulingActive({ windows: [], availability_configured: false }, [area], NOW), false);
  assert.equal(p.isSchedulingActive(set, [area], NOW + 40 * DAY), false);
});

test('each scheduled request pops up for 30 seconds only and is then left pending', () => {
  const offer = { id: 7, status: 'PENDING', future_commitment_required: true, expires_in_seconds: 600 };
  const shown = new Map();
  assert.equal(p.selectScheduledPopup([offer], shown, NOW).seconds, 30);
  assert.equal(p.selectScheduledPopup([offer], shown, NOW + 12000).seconds, 18);
  assert.equal(p.selectScheduledPopup([offer], shown, NOW + 31000), null);
  assert.equal(p.getOpenScheduledOffers([offer]).length, 1);
  assert.equal(p.selectScheduledPopup([offer, { ...offer, id: 8 }], shown, NOW + 31000).offer.id, 8);
});
