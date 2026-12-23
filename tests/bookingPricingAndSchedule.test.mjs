import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createQuoteRequestFingerprint } from '../src/utils/dynamicQuoteSnapshot.ts';
import { resolveTaskSelection } from '../src/utils/catalogTaskSelection.ts';

const bookingPath = path.resolve(
  process.cwd(),
  'src/app/customer/booking.tsx'
);

test('createQuoteRequestFingerprint invalidates quote when taskId changes', () => {
  const baseRequest = {
    bookingMode: 'INSTANT',
    assignmentMode: 'AUTOMATIC',
    addressText: '123 Main St',
    latitude: 12.9716,
    longitude: 77.5946,
    bookingDraft: {
      categoryId: 1,
      taskId: 10,
      schemaVersion: 1,
      durationHours: 2,
      fieldValues: {},
    },
  };

  const fp1 = createQuoteRequestFingerprint(baseRequest);
  const fp2 = createQuoteRequestFingerprint({
    ...baseRequest,
    bookingDraft: {
      ...baseRequest.bookingDraft,
      taskId: 11,
    },
  });

  assert.notEqual(fp1, fp2);
});

test('booking.tsx removes What needs doing UI, preserves back navigation fallback, and uses cross-platform date/time pickers', () => {
  const source = fs.readFileSync(bookingPath, 'utf8');
  assert.doesNotMatch(source, /What needs doing/);
  assert.match(source, /handleSafeBack/);
  assert.match(source, /window\.history\.length > 1/);
  assert.match(source, /\(quoteState\.quote\.breakdown\.totalMinor \/ 100\)\.toFixed\(2\)/);
  assert.match(source, /type:\s*'date'/);
  assert.match(source, /type:\s*'time'/);
  assert.match(source, /event\.type !== 'dismissed' && selected/);
  assert.match(
    source,
    /if \(!categoryId \|\| isLoadingConfig \|\| loadError \|\| selectedTaskIds\.length === 0\)/
  );
  assert.match(
    source,
    /const handleConfirmBooking = async \(\) => \{\s*if \(selectedTaskIds\.length === 0\)/
  );
  assert.match(
    source,
    /disabled=\{\s*isSubmitting \|\|\s*selectedTaskIds\.length === 0/
  );
});

test('resolveTaskSelection handles valid, missing, invalid, changed, and multiple selections', () => {
  const activeTasks = [
    { id: 10, name: 'Task A', active: true },
    { id: 20, name: 'Task B', active: true },
  ];

  // Valid requested task
  assert.deepEqual(resolveTaskSelection([], activeTasks, '10', true), [10]);
  // Changed requested task overrides previous selection
  assert.deepEqual(resolveTaskSelection([10], activeTasks, '20', false), [20]);
  // Missing requested task on initial load returns empty
  assert.deepEqual(resolveTaskSelection([], activeTasks, undefined, true), []);
  // Invalid/ineligible requested task clears stale selection
  assert.deepEqual(resolveTaskSelection([10], activeTasks, '999', false), []);
  assert.deepEqual(resolveTaskSelection([10], activeTasks, 'abc', false), []);
  // Multiple previous selections collapse to single task when no requested param
  assert.deepEqual(resolveTaskSelection([10, 20], activeTasks, undefined, false), [10]);
});

test('booking.tsx renders DynamicQuoteStatus without duplicate DynamicPriceBreakdown or BookingOfferSelector', () => {
  const source = fs.readFileSync(bookingPath, 'utf8');
  assert.match(source, /<DynamicQuoteStatus/);
  assert.doesNotMatch(source, /<DynamicPriceBreakdown/);
  assert.doesNotMatch(source, /<BookingOfferSelector/);
  assert.doesNotMatch(source, /evaluateOfferEligibility/);
});

test('DynamicPriceBreakdown.tsx removes redundant Subtotal/Total fees/Total taxes rows while preserving discount and Total payable', () => {
  const breakdownPath = path.resolve(
    process.cwd(),
    'src/components/customer/booking/DynamicPriceBreakdown.tsx'
  );
  const source = fs.readFileSync(breakdownPath, 'utf8');
  assert.doesNotMatch(source, /label="Subtotal"/);
  assert.doesNotMatch(source, /label="Total fees"/);
  assert.doesNotMatch(source, /label="Total taxes"/);
  assert.match(source, /label="Total discount"/);
  assert.match(source, /label="Total payable"/);
});

test('DynamicQuoteStatus.tsx hides Estimate available card and Valid for countdown while preserving internal expiry and Refresh estimate', () => {
  const quoteStatusPath = path.resolve(
    process.cwd(),
    'src/components/customer/booking/DynamicQuoteStatus.tsx'
  );
  const source = fs.readFileSync(quoteStatusPath, 'utf8');
  assert.doesNotMatch(source, /Estimate available/);
  assert.doesNotMatch(source, /Valid for/);
  assert.match(source, /getQuoteRemainingMilliseconds/);
  assert.match(source, /<DynamicPriceBreakdown/);
  assert.match(source, /label="Refresh estimate"/);
});
