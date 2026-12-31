import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHelperDiscoveryContextKey,
  buildHelperDiscoveryParams,
  getVisibleHelpersForSection,
} from '../src/utils/bookingHelperDiscovery.ts';

test('buildHelperDiscoveryParams builds NOW params without scheduledAt or durationHours', () => {
  const params = buildHelperDiscoveryParams({
    categoryId: 1,
    taskId: 10,
    latitude: 12.9716,
    longitude: 77.5946,
    bookingType: 'NOW',
    scheduledAt: null,
    estimatedHours: 2,
  });

  assert.deepEqual(params, {
    categoryId: 1,
    taskId: 10,
    latitude: 12.9716,
    longitude: 77.5946,
    page: 0,
    size: 20,
  });
});

test('buildHelperDiscoveryParams returns null for SCHEDULE without valid scheduledAt', () => {
  const params = buildHelperDiscoveryParams({
    categoryId: 1,
    taskId: 10,
    latitude: 12.9716,
    longitude: 77.5946,
    bookingType: 'SCHEDULE',
    scheduledAt: null,
    estimatedHours: 3,
  });
  assert.equal(params, null);
});

test('buildHelperDiscoveryParams includes scheduledAt and durationHours for SCHEDULE', () => {
  const params = buildHelperDiscoveryParams(
    {
      categoryId: 1,
      taskId: 10,
      latitude: 12.9716,
      longitude: 77.5946,
      bookingType: 'SCHEDULE',
      scheduledAt: '2026-12-31T10:00:00.000Z',
      estimatedHours: 4,
    },
    2,
    20
  );

  assert.deepEqual(params, {
    categoryId: 1,
    taskId: 10,
    latitude: 12.9716,
    longitude: 77.5946,
    page: 2,
    size: 20,
    scheduledAt: '2026-12-31T10:00:00.000Z',
    durationHours: 4,
  });
});

test('buildHelperDiscoveryContextKey changes when durationHours, location, or scheduledAt changes', () => {
  const base = {
    categoryId: 1,
    taskId: 10,
    latitude: 12.9716,
    longitude: 77.5946,
    bookingType: 'SCHEDULE',
    scheduledAt: '2026-12-31T10:00:00.000Z',
    estimatedHours: 2,
  };

  const k1 = buildHelperDiscoveryContextKey(base);
  const k2 = buildHelperDiscoveryContextKey({ ...base, estimatedHours: 3 });
  const k3 = buildHelperDiscoveryContextKey({ ...base, latitude: 13.0 });

  assert.notEqual(k1, k2);
  assert.notEqual(k1, k3);
});

test('getVisibleHelpersForSection limits collapsed list to 2 and preserves selected helper', () => {
  const helpers = [
    { helperId: 1 },
    { helperId: 2 },
    { helperId: 3 },
    { helperId: 4 },
  ];

  assert.deepEqual(
    getVisibleHelpersForSection(helpers, false, undefined, 2).map((h) => h.helperId),
    [1, 2]
  );

  // Selected helper outside first 2 remains visible without duplicates
  assert.deepEqual(
    getVisibleHelpersForSection(helpers, false, 4, 2).map((h) => h.helperId),
    [1, 2, 4]
  );

  // Selected helper inside first 2 is not duplicated
  assert.deepEqual(
    getVisibleHelpersForSection(helpers, false, 2, 2).map((h) => h.helperId),
    [1, 2]
  );

  // Expanded shows all loaded helpers
  assert.deepEqual(
    getVisibleHelpersForSection(helpers, true, 4, 2).map((h) => h.helperId),
    [1, 2, 3, 4]
  );
});

test('Service Details no longer imports or calls discoverEligibleHelpers or ScheduleFields', async () => {
  const fs = await import('node:fs');
  const source = fs.readFileSync(
    new URL('../src/app/customer/service-details.tsx', import.meta.url),
    'utf8'
  );
  assert.doesNotMatch(source, /discoverEligibleHelpers/);
  assert.doesNotMatch(source, /ScheduleFields/);
  assert.doesNotMatch(source, /Choose your helper/);
});

test('booking.tsx locks Now/Schedule mode during DIRECT and NEEDS_RESELECTION', async () => {
  const fs = await import('node:fs');
  const source = fs.readFileSync(
    new URL('../src/app/customer/booking.tsx', import.meta.url),
    'utf8'
  );
  assert.match(source, /isDirectModeLocked/);
  assert.match(source, /selectionMode === 'NEEDS_RESELECTION'/);
  assert.match(source, /const showNow = !isDirectModeLocked \|\| bookingType === 'NOW'/);
  assert.match(source, /const showSchedule =\s*!isDirectModeLocked \|\| bookingType === 'SCHEDULE'/);
});
