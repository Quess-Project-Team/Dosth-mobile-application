import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { isDynamicPriceBreakdown } from '../src/utils/dynamicQuoteValidation.ts';
import {
  resolveHistoricalPricing,
  resolveHistoricalPricingAliases,
} from '../src/utils/historicalPricing.ts';
import {
  normalizeCustomerBookingDetail,
  normalizeCustomerBookingPage,
} from '../src/utils/bookingNormalizer.ts';

const validBreakdown = {
  currency: 'INR',
  subtotalMinor: 60000,
  feeMinor: 2000,
  taxMinor: 1000,
  discountMinor: 5000,
  totalMinor: 58000,
  lineItems: [
    {
      id: 'service',
      type: 'SERVICE',
      label: 'Service',
      amountMinor: 60000,
    },
    {
      id: 'fee',
      type: 'PLATFORM_FEE',
      label: 'Platform fee',
      amountMinor: 2000,
    },
    {
      id: 'tax',
      type: 'TAX',
      label: 'Tax',
      amountMinor: 1000,
    },
    {
      id: 'discount',
      type: 'DISCOUNT',
      label: 'Promo',
      amountMinor: 5000,
    },
  ],
};

function createSnapshot(pricingModel = 'HOURLY') {
  return {
    quoteId: '123e4567-e89b-12d3-a456-426614174000',
    pricingModel,
    bookingDraft: {
      categoryId: 1,
      taskId: 2,
      schemaVersion: 1,
      fieldValues: {},
    },
    configurationSnapshot: {
      currency: 'INR',
      schemaVersion: 1,
      pricingModel,
    },
    breakdown: structuredClone(validBreakdown),
  };
}

describe('Task 9: Historical Pricing & Booking Lifecycle', () => {
  it('validates the historical price breakdown', () => {
    assert.equal(
      isDynamicPriceBreakdown(validBreakdown),
      true
    );
  });

  for (const model of [
    'HOURLY',
    'FIXED',
    'QUANTITY',
    'PACKAGE',
  ]) {
    it(`accepts a valid ${model} historical snapshot`, () => {
      const snapshot = createSnapshot(model);
      const result = resolveHistoricalPricing(snapshot);

      assert.equal(result.status, 'VALID');
      assert.equal(result.pricingModel, model);
      assert.deepEqual(
        result.breakdown,
        snapshot.breakdown
      );
    });
  }

  it('recognizes missing snapshots as legacy bookings', () => {
    assert.deepEqual(
      resolveHistoricalPricing(undefined),
      { status: 'LEGACY' }
    );

    assert.deepEqual(
      resolveHistoricalPricing(null),
      { status: 'LEGACY' }
    );
  });

  it('rejects malformed snapshot values', () => {
    for (const value of [
      {},
      [],
      '',
      123,
      false,
      validBreakdown,
    ]) {
      assert.equal(
        resolveHistoricalPricing(value).status,
        'INVALID'
      );
    }
  });

  it('rejects unsupported pricing models', () => {
    assert.equal(
      resolveHistoricalPricing(
        createSnapshot('UNKNOWN')
      ).status,
      'INVALID'
    );
  });

  it('rejects missing or blank quote identifiers', () => {
    for (const quoteId of [undefined, null, '', '   ']) {
      assert.equal(
        resolveHistoricalPricing({
          ...createSnapshot(),
          quoteId,
        }).status,
        'INVALID'
      );
    }
  });

  it('rejects fractional monetary amounts', () => {
    const snapshot = createSnapshot();
    snapshot.breakdown.totalMinor = 580.5;

    assert.equal(
      resolveHistoricalPricing(snapshot).status,
      'INVALID'
    );
  });

  it('rejects inconsistent historical totals', () => {
    const snapshot = createSnapshot();
    snapshot.breakdown.totalMinor = 63000;

    assert.equal(
      resolveHistoricalPricing(snapshot).status,
      'INVALID'
    );
  });

  it('rejects unsupported historical currency', () => {
    const snapshot = createSnapshot();
    snapshot.breakdown.currency = 'USD';

    assert.equal(
      resolveHistoricalPricing(snapshot).status,
      'INVALID'
    );
  });

  it('preserves the original historical discount', () => {
    const result = resolveHistoricalPricing(
      createSnapshot('FIXED')
    );

    assert.equal(result.status, 'VALID');
    assert.equal(result.breakdown.discountMinor, 5000);
    assert.equal(result.breakdown.totalMinor, 58000);
  });

  it('does not apply live quote expiry to historical bookings', () => {
    const result = resolveHistoricalPricing({
      ...createSnapshot(),
      expiresAt: '2020-01-01T00:00:00Z',
    });

    assert.equal(result.status, 'VALID');
  });

  it('preserves camelCase historical pricing', () => {
    const snapshot = createSnapshot('FIXED');

    const booking = normalizeCustomerBookingDetail({
      id: 101,
      categoryName: 'Cleaning',
      addressText: 'Test address',
      dynamicPricing: snapshot,
    });

    assert.deepEqual(
      booking.dynamicPricing,
      snapshot
    );

    assert.equal(
      resolveHistoricalPricing(
        booking.dynamicPricing
      ).status,
      'VALID'
    );
  });

  it('normalizes snake_case historical pricing', () => {
    const snapshot = createSnapshot('PACKAGE');

    const booking = normalizeCustomerBookingDetail({
      id: 102,
      category: 'Cleaning',
      address: 'Test address',
      dynamic_pricing: snapshot,
    });

    assert.deepEqual(
      booking.dynamicPricing,
      snapshot
    );

    assert.equal(
      resolveHistoricalPricing(
        booking.dynamicPricing
      ).status,
      'VALID'
    );
  });

  it('preserves legacy booking compatibility', () => {
    const booking = normalizeCustomerBookingDetail({
      id: 103,
      category: 'Cleaning',
      hourly_rate: 299,
      estimated_hours: 2,
    });

    assert.equal(booking.dynamicPricing, null);
    assert.equal(booking.hourlyRate, 299);
    assert.equal(booking.estimatedHours, 2);

    assert.equal(
      resolveHistoricalPricing(
        booking.dynamicPricing
      ).status,
      'LEGACY'
    );
  });

  it('does not treat malformed pricing as legacy', () => {
    const booking = normalizeCustomerBookingDetail({
      id: 104,
      category: 'Cleaning',
      dynamic_pricing: {},
    });

    assert.equal(
      resolveHistoricalPricing(
        booking.dynamicPricing
      ).status,
      'INVALID'
    );
  });

  it('preserves historical pricing in booking history', () => {
    const snapshot = createSnapshot('QUANTITY');

    const page = normalizeCustomerBookingPage({
      content: [
        {
          id: 105,
          category: 'Cleaning',
          dynamic_pricing: snapshot,
        },
        {
          id: 106,
          category: 'Handyman',
        },
      ],
      page: 0,
      size: 20,
      totalElements: 2,
    });

    assert.equal(page.content.length, 2);

    assert.deepEqual(
      page.content[0].dynamicPricing,
      snapshot
    );

    assert.equal(
      page.content[1].dynamicPricing,
      null
    );
  });
});
describe('Historical Pricing Alias Validation', () => {
  it('accepts missing aliases as legacy pricing', () => {
    assert.equal(
      resolveHistoricalPricingAliases(undefined, null).status,
      'LEGACY'
    );
  });

  it('accepts a camelCase-only snapshot', () => {
    assert.equal(
      resolveHistoricalPricingAliases(
        createSnapshot('HOURLY'),
        undefined
      ).status,
      'VALID'
    );
  });

  it('accepts a snake_case-only snapshot', () => {
    assert.equal(
      resolveHistoricalPricingAliases(
        null,
        createSnapshot('FIXED')
      ).status,
      'VALID'
    );
  });

  it('accepts matching historical snapshots', () => {
    const snapshot = createSnapshot('PACKAGE');

    assert.equal(
      resolveHistoricalPricingAliases(
        snapshot,
        structuredClone(snapshot)
      ).status,
      'VALID'
    );
  });

  it('accepts equivalent breakdowns with different property ordering', () => {
    const snapshot = createSnapshot('QUANTITY');
    const reordered = structuredClone(snapshot);

    reordered.breakdown = Object.fromEntries(
      Object.entries(reordered.breakdown).reverse()
    );

    assert.equal(
      resolveHistoricalPricingAliases(
        snapshot,
        reordered
      ).status,
      'VALID'
    );
  });

  it('rejects conflicting quote identifiers', () => {
    const snapshot = createSnapshot('HOURLY');
    const conflicting = structuredClone(snapshot);

    conflicting.quoteId =
      '12345678-1234-4234-8234-123456789abc';

    assert.equal(
      resolveHistoricalPricingAliases(
        snapshot,
        conflicting
      ).status,
      'INVALID'
    );
  });

  it('rejects conflicting pricing models', () => {
    assert.equal(
      resolveHistoricalPricingAliases(
        createSnapshot('HOURLY'),
        createSnapshot('FIXED')
      ).status,
      'INVALID'
    );
  });

  it('rejects a malformed snake_case snapshot', () => {
    assert.equal(
      resolveHistoricalPricingAliases(
        createSnapshot('HOURLY'),
        {}
      ).status,
      'INVALID'
    );
  });

  it('rejects a malformed camelCase snapshot', () => {
    assert.equal(
      resolveHistoricalPricingAliases(
        {},
        createSnapshot('HOURLY')
      ).status,
      'INVALID'
    );
  });

  it('rejects conflicting valid historical breakdowns', () => {
    const snapshot = createSnapshot('HOURLY');
    const conflicting = structuredClone(snapshot);

    conflicting.breakdown.lineItems[0].label += ' changed';

    assert.equal(
      resolveHistoricalPricingAliases(
        snapshot,
        conflicting
      ).status,
      'INVALID'
    );
  });
});