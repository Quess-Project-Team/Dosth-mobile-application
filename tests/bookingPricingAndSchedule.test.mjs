import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createQuoteRequestFingerprint } from '../src/utils/dynamicQuoteSnapshot.ts';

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

test('booking.tsx enforces single-task selection, clears estimate on 0 tasks, and guards picker dismissal', () => {
  const source = fs.readFileSync(bookingPath, 'utf8');
  assert.match(
    source,
    /const toggleTask = \(taskId: number\) => \{\s*setSelectedTaskIds\(\(current\) =>\s*current\.includes\(taskId\) \? \[\] : \[taskId\]\s*\);/
  );
  assert.match(
    source,
    /if \(!categoryId \|\| isLoadingConfig \|\| loadError \|\| selectedTaskIds\.length === 0\)/
  );
  assert.match(source, /event\.type !== 'dismissed' && selected/);
  assert.match(
    source,
    /const handleConfirmBooking = async \(\) => \{\s*if \(selectedTaskIds\.length === 0\)/
  );
  assert.match(
    source,
    /disabled=\{\s*isSubmitting \|\|\s*selectedTaskIds\.length === 0/
  );
});
