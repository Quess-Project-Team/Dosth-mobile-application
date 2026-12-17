import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  hasValidOfferExpiration,
  selectNextValidOffer,
} from '../src/utils/helperOfferPolling.ts';

describe('Helper Offer Polling Reliability', () => {
  const baseOffer = {
    id: 1,
    booking_id: 100,
    status: 'PENDING',
    category: 'Cleaning',
    address_text: '123 Main St',
  };

  it('rejects zero, negative, missing, NaN, and infinite expiration', () => {
    assert.equal(hasValidOfferExpiration({ expires_in_seconds: 0 }), false);
    assert.equal(hasValidOfferExpiration({ expires_in_seconds: -5 }), false);
    assert.equal(hasValidOfferExpiration({}), false);
    assert.equal(hasValidOfferExpiration({ expires_in_seconds: Number.NaN }), false);
    assert.equal(hasValidOfferExpiration({ expires_in_seconds: Number.POSITIVE_INFINITY }), false);
    assert.equal(hasValidOfferExpiration(null), false);
  });

  it('accepts positive finite backend expiration and rounds up countdown', () => {
    const offer = { ...baseOffer, id: 2, expires_in_seconds: 18.2 };
    assert.deepEqual(selectNextValidOffer([offer]), {
      offer,
      countdownSeconds: 19,
    });
  });

  it('skips an expired first offer and selects a subsequent valid offer', () => {
    const expiredFirst = { ...baseOffer, id: 3, status: 'PENDING', expires_in_seconds: 0 };
    const validSecond = { ...baseOffer, id: 4, status: 'OFFERED', expires_in_seconds: 12 };
    assert.deepEqual(selectNextValidOffer([expiredFirst, validSecond]), {
      offer: validSecond,
      countdownSeconds: 12,
    });
  });

  it('ignores non-pending offers even with positive expiration', () => {
    const accepted = { ...baseOffer, id: 5, status: 'ACCEPTED', expires_in_seconds: 25 };
    assert.deepEqual(selectNextValidOffer([accepted]), {
      offer: null,
      countdownSeconds: 0,
    });
  });
});
