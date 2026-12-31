import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHelperDiscoveryContextKey,
  buildHelperDiscoveryParams,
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
