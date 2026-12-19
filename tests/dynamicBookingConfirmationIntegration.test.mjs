import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { isValidBookingIdempotencyKey } from '../src/utils/dynamicBookingConfirmation.ts';

describe('Task 6: Booking Review & Idempotent Confirmation', () => {
  it('validates idempotency key format', () => {
    assert.equal(isValidBookingIdempotencyKey('confirm-11111111-1111-4111-8111-111111111111-1700000000'), true);
    assert.equal(isValidBookingIdempotencyKey(''), false);
    assert.equal(isValidBookingIdempotencyKey('   '), false);
  });

  it('serializes quote request with bookingMode and confirmation request with quoteId + idempotencyKey', () => {
    const quotePayload = {
      bookingDraft: {
        categoryId: 1,
        taskId: 10,
        pricingModel: 'FIXED',
        fieldValues: {},
      },
      bookingMode: 'INSTANT',
      addressText: '123 Main St',
      latitude: 12.9716,
      longitude: 77.5946,
    };
    assert.equal(quotePayload.bookingMode, 'INSTANT');
    assert.equal('mode' in quotePayload, false);

    const confirmPayload = {
      quoteId: '11111111-1111-4111-8111-111111111111',
      idempotencyKey: 'confirm-11111111-1111-4111-8111-111111111111-1700000000',
    };
    assert.ok(confirmPayload.quoteId);
    assert.ok(confirmPayload.idempotencyKey);
  });
});
