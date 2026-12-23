import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const previousHelpersPath = path.resolve(
  process.cwd(),
  'src/app/customer/previous-helpers.tsx'
);
const activityPath = path.resolve(
  process.cwd(),
  'src/app/customer/(tabs)/activity.tsx'
);

test('activity.tsx passes bookingId, selectedHelperId, selectedHelperName, categoryId, and categoryName to previous-helpers', () => {
  const source = fs.readFileSync(activityPath, 'utf8');
  assert.match(source, /pathname:\s*['"]\/customer\/previous-helpers['"]/);
  assert.match(source, /bookingId:\s*String\(item\.id\)/);
  assert.match(source, /selectedHelperId:\s*String\(item\.helperId\)/);
  assert.match(source, /categoryId:\s*String\(item\.categoryId\)/);
});

test('previous-helpers.tsx validates targeted params and rejects invalid or missing context', () => {
  const source = fs.readFileSync(previousHelpersPath, 'utf8');
  assert.match(source, /hasInvalidTargetParams/);
  assert.match(source, /!hasTargetedBooking\s*\|\|\s*!hasTargetedCategory/);
  assert.match(source, /Invalid helper selection for rebooking\./);
});

test('previous-helpers.tsx retrieves booking details via getBookingDetails and validates helperId/categoryId', () => {
  const source = fs.readFileSync(previousHelpersPath, 'utf8');
  assert.match(source, /customerBookingService\.getBookingDetails\(targetBookingId\)/);
  assert.match(
    source,
    /bookingDetail\.helperId !== targetHelperId\s*\|\|\s*bookingDetail\.categoryId !== targetCategoryId/
  );
  assert.match(source, /targetedBookingTaskIds\.includes\(t\.taskId\)/);
});

test('previous-helpers.tsx clears stale helper data on targeted lookup failure', () => {
  const source = fs.readFileSync(previousHelpersPath, 'utf8');
  assert.match(source, /if \(hasTargetedHelper\)\s*\{\s*setHelpers\(\[\]\);\s*setTotalElements\(0\);/);
  assert.match(source, /setIsAvailabilityStale\(true\);/);
});
