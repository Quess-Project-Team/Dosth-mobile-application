import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { normalizeCustomerBookingDetail } from '../src/utils/bookingNormalizer.ts';
import { resolveHistoricalPricing } from '../src/utils/historicalPricing.ts';

describe('Customer Booking Normalizer Alias Conflict Validation', () => {
  it('preserves conflicting camelCase and snake_case aliases as invalid rather than legacy', () => {
    const normalized = normalizeCustomerBookingDetail({
      id: 101,
      customerId: 7,
      categoryName: 'Cleaning',
      status: 'COMPLETED',
      dynamicPricing: {
        pricingModel: 'FIXED',
        breakdown: {
          currency: 'INR',
          subtotalMinor: 50000,
          feeMinor: 0,
          taxMinor: 0,
          discountMinor: 0,
          totalMinor: 50000,
          lineItems: [{ id: 's', type: 'SERVICE', label: 'Service', amountMinor: 50000 }],
        },
      },
      dynamic_pricing: {
        pricingModel: 'HOURLY',
        breakdown: {
          currency: 'INR',
          subtotalMinor: 40000,
          feeMinor: 0,
          taxMinor: 0,
          discountMinor: 0,
          totalMinor: 40000,
          lineItems: [{ id: 's', type: 'SERVICE', label: 'Service', amountMinor: 40000 }],
        },
      },
    });
    assert.equal(resolveHistoricalPricing(normalized.dynamicPricing).status, 'INVALID');
  });
});
