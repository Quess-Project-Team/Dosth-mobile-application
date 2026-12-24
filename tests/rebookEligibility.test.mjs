import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  getRebookEligibilityErrorMessage,
  getRebookEligibilityReasonMessages,
  isBookingRebookable,
} from '../src/utils/rebookEligibility.ts';

const servicePath = path.resolve(
  process.cwd(),
  'src/services/customerBookingService.ts'
);

test('customerBookingService.getHelperRebookEligibility calls /customers/me/helpers/{helperId}/rebook-eligibility with validated coordinates', () => {
  const source = fs.readFileSync(servicePath, 'utf8');
  assert.match(source, /async getHelperRebookEligibility\(/);
  assert.match(
    source,
    /\/customers\/me\/helpers\/\$\{helperId\}\/rebook-eligibility/
  );
  assert.match(source, /params:\s*\{\s*latitude,\s*longitude\s*\}/);
  assert.match(source, /Number\.isSafeInteger\(helperId\)\s*\|\|\s*helperId\s*<=\s*0/);
  assert.match(source, /latitude\s*<\s*-90\s*\|\|\s*latitude\s*>\s*90/);
  assert.match(source, /longitude\s*<\s*-180\s*\|\|\s*longitude\s*>\s*180/);
});

test('getRebookEligibilityReasonMessages maps all documented codes, deduplicates, and handles unknown codes', () => {
  const all = getRebookEligibilityReasonMessages([
    'OFFLINE',
    'LOCATION_STALE',
    'OUT_OF_COVERAGE',
    'BUSY',
    'NO_ELIGIBLE_TASKS',
    'HELPER_NOT_APPROVED',
    'KYC_NOT_APPROVED',
    'ACCOUNT_INACTIVE',
    'DOCUMENTS_NOT_APPROVED_OR_UNAVAILABLE',
    'UNKNOWN_CODE',
  ]);

  assert.deepEqual(all, [
    'This helper is offline right now',
    "We can't confirm this helper's location right now",
    'This helper does not cover your address',
    'This helper is busy on another booking',
    'This helper has no services available for booking right now',
    "This helper can't take bookings right now",
  ]);
});

test('getRebookEligibilityErrorMessage handles 503, 404, 400, and network errors', () => {
  const makeAxiosError = (status, code, message = 'Request failed') => ({
    isAxiosError: true,
    response: {
      status,
      data: { code, message },
    },
  });

  for (const code of [
    'QUOTE_POLICY_UNAPPROVED',
    'CONFIRMATION_POLICY_UNAPPROVED',
    'DIRECT_DISPATCH_UNAVAILABLE',
    'HELPER_PRESENCE_UNAVAILABLE',
  ]) {
    assert.equal(
      getRebookEligibilityErrorMessage(makeAxiosError(503, code)),
      'Rebooking is temporarily unavailable, please try again'
    );
  }

  assert.equal(
    getRebookEligibilityErrorMessage(makeAxiosError(404, 'REBOOK_HELPER_NOT_FOUND')),
    'This helper is no longer available for rebooking.'
  );

  assert.equal(
    getRebookEligibilityErrorMessage(
      makeAxiosError(400, 'VALIDATION_ERROR', 'Invalid latitude')
    ),
    'Invalid latitude'
  );

  assert.ok(
    getRebookEligibilityErrorMessage(new Error('Network Error')).length > 0
  );
});

test('isBookingRebookable allows only COMPLETED/PAID with valid positive safe integer helperId', () => {
  assert.equal(isBookingRebookable('COMPLETED', 42), true);
  assert.equal(isBookingRebookable('PAID', 42), true);
  assert.equal(isBookingRebookable('CANCELLED', 42), false);
  assert.equal(isBookingRebookable('NO_HELPER', 42), false);
  assert.equal(isBookingRebookable('STARTED', 42), false);
  assert.equal(isBookingRebookable('COMPLETED', null), false);
  assert.equal(isBookingRebookable('COMPLETED', 0), false);
  assert.equal(isBookingRebookable('PAID', -1), false);
});

test('all four rebooking entry points integrate RebookHelperModal and isBookingRebookable', () => {
  const activitySrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/app/customer/(tabs)/activity.tsx'),
    'utf8'
  );
  const detailsSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/app/customer/booking-details.tsx'),
    'utf8'
  );
  const billSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/app/customer/bill.tsx'),
    'utf8'
  );
  const prevSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/app/customer/previous-helpers.tsx'),
    'utf8'
  );

  for (const src of [activitySrc, detailsSrc, billSrc, prevSrc]) {
    assert.match(src, /<RebookHelperModal/);
  }
  for (const src of [activitySrc, detailsSrc, billSrc]) {
    assert.match(src, /isBookingRebookable\(/);
  }
});

test('RebookHelperModal handles DIRECT route params, address revalidation, stale responses, and recovery actions', () => {
  const modalSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/customer/booking/RebookHelperModal.tsx'),
    'utf8'
  );

  assert.match(modalSrc, /assignmentMode:\s*'DIRECT'/);
  assert.match(modalSrc, /selectedHelperId:/);
  assert.match(modalSrc, /selectedHelperName:/);
  assert.match(modalSrc, /categoryId:/);
  assert.match(modalSrc, /taskId:/);
  assert.match(modalSrc, /addressId:/);
  assert.match(modalSrc, /latitude:/);
  assert.match(modalSrc, /longitude:/);
  assert.match(modalSrc, /requestId !== requestIdRef\.current/);
  assert.match(modalSrc, /Choose another helper/);
  assert.match(modalSrc, /Find a helper for me/);
  assert.match(modalSrc, /assignmentMode:\s*'AUTOMATIC'/);
});
