import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseDynamicBookingQuote,
  isQuoteExpired,
} from '../src/utils/dynamicQuoteValidation.ts';

describe('Task 5: Authoritative Quote Integration', () => {
  const validBreakdown = {
    currency: 'INR',
    subtotalMinor: 50000,
    feeMinor: 0,
    discountMinor: 0,
    taxMinor: 0,
    totalMinor: 50000,
    lineItems: [
      {
        id: 'service',
        type: 'SERVICE',
        label: 'Base service',
        amountMinor: 50000,
      },
    ],
  };

  const baseQuote = {
    quoteId: '11111111-1111-4111-8111-111111111111',
    schemaVersion: 1,
    categoryId: 1,
    taskId: 10,
    pricingModel: 'HOURLY',
    bookingMode: 'INSTANT',
    createdAt: '2026-12-17T09:00:00Z',
    expiresAt: '2026-12-17T09:15:00Z',
    breakdown: validBreakdown,
    appliedOffer: null,
  };

  it('parses valid backend quote responses', () => {
    const parsed = parseDynamicBookingQuote(baseQuote);
    assert.ok(parsed);
    assert.equal(parsed.quoteId, baseQuote.quoteId);
    assert.equal(parsed.breakdown.totalMinor, 50000);
  });

  it('rejects non-integer minor monetary units', () => {
    const invalid = {
      ...baseQuote,
      breakdown: { ...validBreakdown, totalMinor: 500.5 },
    };
    assert.equal(parseDynamicBookingQuote(invalid), null);
  });

  it('detects expired quotes using expiresAt', () => {
    const now = Date.parse('2026-12-17T09:20:00Z');
    assert.equal(isQuoteExpired(baseQuote, now), true);
    const before = Date.parse('2026-12-17T09:05:00Z');
    assert.equal(isQuoteExpired(baseQuote, before), false);
  });
});
