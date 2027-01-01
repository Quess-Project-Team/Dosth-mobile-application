import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getAvailableBookingOffers,
  isBookingOfferEligibility,
  resolveSelectedBookingOffer,
} from '../src/utils/dynamicPromotionValidation.ts';

describe('Task 8: Offer Eligibility & Discounted Quotes', () => {
  const now = Date.parse('2026-12-17T10:00:00Z');

  const eligibleItem = {
    offer: {
      id: 'offer-1',
      code: 'SAVE10',
      title: '10% Off',
      active: true,
      startsAt: '2026-12-17T00:00:00Z',
      endsAt: '2026-12-18T00:00:00Z',
      discount: { type: 'PERCENTAGE', percentage: 10 },
    },
    status: 'ELIGIBLE',
  };

  const ineligibleItem = {
    offer: {
      id: 'offer-2',
      code: 'FIRST50',
      title: 'First Booking',
      active: true,
      startsAt: '2026-12-17T00:00:00Z',
      endsAt: '2026-12-18T00:00:00Z',
      discount: { type: 'PERCENTAGE', percentage: 20 },
    },
    status: 'INELIGIBLE',
    reason: 'First booking only',
  };

  const expiredItem = {
    offer: {
      id: 'offer-3',
      code: 'OLD',
      title: 'Expired',
      active: true,
      startsAt: '2026-12-15T00:00:00Z',
      endsAt: '2026-12-16T00:00:00Z',
      discount: { type: 'PERCENTAGE', percentage: 5 },
    },
    status: 'ELIGIBLE',
  };

  it('maps eligible and ineligible offers while filtering out expired offers', () => {
    const available = getAvailableBookingOffers(
      [eligibleItem, ineligibleItem, expiredItem],
      now
    );
    assert.deepEqual(available.map((o) => o.offer.id), ['offer-1', 'offer-2']);
    assert.equal(available[1].reason, 'First booking only');
  });

  it('resolves only eligible selected offer and clears ineligible selection', () => {
    const available = getAvailableBookingOffers([eligibleItem, ineligibleItem], now);
    assert.equal(resolveSelectedBookingOffer('offer-1', available, now), 'offer-1');
    assert.equal(resolveSelectedBookingOffer('offer-2', available, now), null);
    assert.equal(resolveSelectedBookingOffer(null, available, now), null);
  });

  it('accepts the backend eligibility response item shape with nullable reason', () => {
    const responseItem = {
      offer: {
        id: 'offer-1',
        title: '10% Off',
        description: null,
        terms: [],
        active: true,
        displayOrder: 1,
        startsAt: null,
        endsAt: null,
        imageUrl: null,
        discount: { type: 'PERCENTAGE', percentage: 10 },
      },
      status: 'ELIGIBLE',
      reason: null,
    };

    assert.equal(isBookingOfferEligibility(responseItem), true);
    assert.deepEqual(getAvailableBookingOffers([responseItem], now), [responseItem]);
  });
});
