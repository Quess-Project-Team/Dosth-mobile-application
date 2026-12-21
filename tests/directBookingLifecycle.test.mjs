import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createQuoteRequestFingerprint } from '../src/utils/dynamicQuoteSnapshot.ts';

describe('Step 11: Exclusive Direct Booking Lifecycle & Quote Fingerprinting', () => {
  const baseRequest = {
    bookingDraft: {
      categoryId: 4,
      taskId: 12,
      schemaVersion: 1,
      durationHours: 2,
      fieldValues: {},
    },
    bookingMode: 'INSTANT',
    addressText: '123 Main St',
    latitude: 12.9716,
    longitude: 77.5946,
  };

  it('produces distinct fingerprints for AUTOMATIC vs DIRECT and different selectedHelperId', () => {
    const autoFp = createQuoteRequestFingerprint(baseRequest, 'HOURLY');
    const direct91Fp = createQuoteRequestFingerprint(
      { ...baseRequest, assignmentMode: 'DIRECT', selectedHelperId: 91 },
      'HOURLY'
    );
    const direct92Fp = createQuoteRequestFingerprint(
      { ...baseRequest, assignmentMode: 'DIRECT', selectedHelperId: 92 },
      'HOURLY'
    );

    assert.notEqual(autoFp, direct91Fp);
    assert.notEqual(direct91Fp, direct92Fp);
  });

  it('preserves automatic booking fingerprint when assignmentMode is omitted', () => {
    const omitted = createQuoteRequestFingerprint(baseRequest, 'HOURLY');
    const explicit = createQuoteRequestFingerprint(
      { ...baseRequest, assignmentMode: 'AUTOMATIC' },
      'HOURLY'
    );
    assert.equal(omitted, explicit);
  });
});
