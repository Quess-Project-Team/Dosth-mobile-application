import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getChosenScheduleIso,
  getDirectScheduledErrorMessage,
  getScheduleTimeError,
  getScheduleWindow,
  isHelperSelectable,
} from '../src/utils/scheduledFulfilment.ts';
import { createQuoteRequestFingerprint } from '../src/utils/dynamicQuoteSnapshot.ts';

const NOW = new Date('2026-12-29T10:00:00').getTime();

test('schedule window comes from form-config and falls back to 1 hour and 7 days', () => {
  assert.deepEqual(getScheduleWindow(undefined), getScheduleWindow({ horizon_seconds: -1 }));
  const window = getScheduleWindow({ minimum_advance_seconds: 7200, horizon_seconds: 259200 });
  assert.equal(
    getScheduleTimeError(NOW + 3600_000, NOW, window),
    'Choose a time at least 2 hours from now.'
  );
  assert.equal(
    getScheduleTimeError(NOW + 4 * 86400_000, NOW, window),
    'Choose a time within the next 3 days.'
  );
});

test('a chosen time is sent only when complete and allowed', () => {
  assert.equal(getChosenScheduleIso('2026-12-30', '', NOW), null);
  assert.equal(getChosenScheduleIso('2026-12-29', '10:30', NOW), null);
  assert.equal(
    getChosenScheduleIso('2026-12-30', '10:00', NOW),
    new Date('2026-12-30T10:00:00').toISOString()
  );
});

test('an offline helper can be picked for later but not for now', () => {
  const offline = { availableNow: false, directBookingEligible: true };
  assert.equal(isHelperSelectable(offline, true), true);
  assert.equal(isHelperSelectable(offline, false), false);
  assert.equal(isHelperSelectable({ availableNow: true, directBookingEligible: false }, true), false);
});

test('direct scheduled errors are explained, others pass through', () => {
  assert.match(
    getDirectScheduledErrorMessage({ code: 'HELPER_UNAVAILABLE', userMessage: 'x' }),
    /not free at that time/
  );
  assert.equal(getDirectScheduledErrorMessage({ code: 'OTHER', userMessage: 'x' }), 'x');
});

test('changing the scheduled time invalidates a direct quote', () => {
  const request = {
    bookingDraft: { categoryId: 1, taskId: 2, schemaVersion: 1, durationHours: 2, fieldValues: {} },
    bookingMode: 'SCHEDULED',
    assignmentMode: 'DIRECT',
    selectedHelperId: 9,
    scheduledAt: '2026-12-30T04:30:00.000Z',
    addressText: 'a',
    latitude: 12,
    longitude: 77,
  };
  assert.notEqual(
    createQuoteRequestFingerprint(request, 'HOURLY'),
    createQuoteRequestFingerprint({ ...request, scheduledAt: '2026-12-30T05:30:00.000Z' }, 'HOURLY')
  );
});
