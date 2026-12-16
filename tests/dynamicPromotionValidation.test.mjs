import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isPromotionCurrentlyActive,
  isPromotionPlacement,
  isPromotionAction,
  isPromotionalBanner,
  isOfferDiscount,
  isBookingOffer,
  isBookingOfferEligibility,
  getActivePromotionalBanners,
  getAvailableBookingOffers,
  isBookingOfferSelectable,
  getEligibleBookingOffers,
  resolveSelectedBookingOffer,
} from '../src/utils/dynamicPromotionValidation.ts';

const NOW = Date.parse(
  '2026-12-16T10:00:00Z'
);

const createBanner = (overrides = {}) => ({
  id: 'banner-001',
  title: 'Sample promotional banner',
  description: 'Sample description',
  imageUrl: null,
  placement: 'CUSTOMER_HOME',
  active: true,
  displayOrder: 1,
  startsAt: '2026-12-15T00:00:00Z',
  endsAt: '2026-12-17T00:00:00Z',
  action: {
    type: 'CATEGORY',
    categoryId: 10,
  },
  ...overrides,
});

const createOffer = (overrides = {}) => ({
  id: 'offer-001',
  title: 'Sample booking offer',
  description: 'Sample offer description',
  terms: ['Sample offer terms'],
  active: true,
  displayOrder: 1,
  startsAt: '2026-12-15T00:00:00Z',
  endsAt: '2026-12-17T00:00:00Z',
  discount: {
    type: 'PERCENTAGE',
    percentage: 10,
    maximumDiscountMinor: 5000,
  },
  ...overrides,
});

const createEligibility = (
  status = 'ELIGIBLE',
  overrides = {}
) => ({
  offer: createOffer(overrides),
  status,
});

// Banner validation

test('accepts a valid promotional banner', () => {
  assert.equal(
    isPromotionalBanner(createBanner()),
    true
  );
});

test('accepts a banner without optional metadata', () => {
  assert.equal(
    isPromotionalBanner({
      id: 'banner-001',
      title: 'Sample banner',
      placement: 'CUSTOMER_HOME',
      active: true,
      action: { type: 'NONE' },
    }),
    true
  );
});

const invalidBanners = [
  ['null banner', null],
  ['array banner', []],
  ['empty identifier', createBanner({ id: '' })],
  ['unsafe identifier', createBanner({ id: '__proto__' })],
  ['untrimmed identifier', createBanner({ id: ' banner ' })],
  ['empty title', createBanner({ title: ' ' })],
  ['invalid active status', createBanner({ active: 'true' })],
  ['invalid placement', createBanner({ placement: 'UNKNOWN' })],
  ['fractional display order', createBanner({ displayOrder: 1.5 })],
  ['invalid image metadata', createBanner({ imageUrl: 123 })],
  ['invalid description', createBanner({ description: false })],
  ['missing action', createBanner({ action: undefined })],
];

for (const [name, banner] of invalidBanners) {
  test(`rejects ${name}`, () => {
    assert.equal(
      isPromotionalBanner(banner),
      false
    );
  });
}

// Placement validation

for (const placement of [
  'CUSTOMER_HOME',
  'SERVICE_DETAILS',
  'BOOKING',
]) {
  test(`accepts placement ${placement}`, () => {
    assert.equal(
      isPromotionPlacement(placement),
      true
    );
  });
}

test('rejects unsupported placement', () => {
  assert.equal(
    isPromotionPlacement('UNKNOWN'),
    false
  );
});

// Navigation action validation

const validActions = [
  { type: 'NONE' },
  { type: 'CATEGORY', categoryId: 10 },
  { type: 'SERVICE', categoryId: 10, taskId: 20 },
  { type: 'OFFER', offerId: 'offer-001' },
];

for (const action of validActions) {
  test(`accepts ${action.type} action`, () => {
    assert.equal(
      isPromotionAction(action),
      true
    );
  });
}

const invalidActions = [
  null,
  { type: 'EXTERNAL_URL', url: 'https://example.com' },
  { type: 'CATEGORY', categoryId: 0 },
  { type: 'CATEGORY', categoryId: -1 },
  { type: 'CATEGORY', categoryId: '10' },
  { type: 'SERVICE', categoryId: 10 },
  { type: 'SERVICE', categoryId: 10, taskId: 0 },
  { type: 'OFFER', offerId: '' },
  { type: 'OFFER', offerId: 'constructor' },
];

for (const action of invalidActions) {
  test(
    `rejects invalid action ${JSON.stringify(action)}`,
    () => {
      assert.equal(
        isPromotionAction(action),
        false
      );
    }
  );
}

// Promotion availability

test('recognizes an active promotion', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner(),
      NOW
    ),
    true
  );
});

test('rejects inactive promotions', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({ active: false }),
      NOW
    ),
    false
  );
});

test('rejects upcoming promotions', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({
        startsAt: '2026-12-16T12:00:00Z',
      }),
      NOW
    ),
    false
  );
});

test('rejects expired promotions', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({
        endsAt: '2026-12-16T09:00:00Z',
      }),
      NOW
    ),
    false
  );
});

test('includes the exact start boundary', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({
        startsAt: '2026-12-16T10:00:00Z',
      }),
      NOW
    ),
    true
  );
});

test('excludes the exact expiration boundary', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({
        endsAt: '2026-12-16T10:00:00Z',
      }),
      NOW
    ),
    false
  );
});

test('supports promotions without date restrictions', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({
        startsAt: null,
        endsAt: null,
      }),
      NOW
    ),
    true
  );
});

test('rejects invalid current time', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner(),
      NaN
    ),
    false
  );
});

test('accepts valid timezone offsets', () => {
  assert.equal(
    isPromotionCurrentlyActive(
      createBanner({
        startsAt: '2026-12-16T15:30:00+05:30',
      }),
      NOW
    ),
    true
  );
});

const invalidDates = [
  '',
  'invalid',
  '2026-12-16',
  '2026-12-16T10:00:00',
  '2026-13-01T10:00:00Z',
  '2026-02-30T10:00:00Z',
  '2027-02-29T10:00:00Z',
  '2026-12-16T24:00:00Z',
  '2026-12-16T10:60:00Z',
  '2026-12-16T10:00:60Z',
  '2026-12-16T10:00:00+15:00',
  '2026-12-16T10:00:00+05:60',
  '2026-12-16T10:00:00+14:30',
];

for (const startsAt of invalidDates) {
  test(`rejects invalid date ${startsAt}`, () => {
    assert.equal(
      isPromotionalBanner(
        createBanner({ startsAt })
      ),
      false
    );
  });
}

test('rejects expiration before promotion start', () => {
  assert.equal(
    isPromotionalBanner(
      createBanner({
        endsAt: '2026-12-14T00:00:00Z',
      })
    ),
    false
  );
});

test('rejects identical start and expiration times', () => {
  assert.equal(
    isPromotionalBanner(
      createBanner({
        endsAt: '2026-12-15T00:00:00Z',
      })
    ),
    false
  );
});

// Banner filtering and ordering

test('filters banners by requested placement', () => {
  const banners = [
    createBanner({ id: 'home' }),
    createBanner({
      id: 'booking',
      placement: 'BOOKING',
    }),
  ];

  assert.deepEqual(
    getActivePromotionalBanners(
      banners,
      'CUSTOMER_HOME',
      NOW
    ).map(item => item.id),
    ['home']
  );
});

test('filters inactive and expired banners', () => {
  const banners = [
    createBanner({ id: 'active' }),
    createBanner({
      id: 'inactive',
      active: false,
    }),
    createBanner({
      id: 'expired',
      endsAt: '2026-12-16T09:00:00Z',
    }),
  ];

  assert.deepEqual(
    getActivePromotionalBanners(
      banners,
      'CUSTOMER_HOME',
      NOW
    ).map(item => item.id),
    ['active']
  );
});

test('sorts banners by display order and identifier', () => {
  const banners = [
    createBanner({ id: 'c', displayOrder: 2 }),
    createBanner({ id: 'b', displayOrder: 1 }),
    createBanner({ id: 'a', displayOrder: 1 }),
  ];

  assert.deepEqual(
    getActivePromotionalBanners(
      banners,
      'CUSTOMER_HOME',
      NOW
    ).map(item => item.id),
    ['a', 'b', 'c']
  );
});

test('defaults missing display order to zero', () => {
  const banners = [
    createBanner({ id: 'b', displayOrder: 1 }),
    createBanner({ id: 'a', displayOrder: null }),
  ];

  assert.deepEqual(
    getActivePromotionalBanners(
      banners,
      'CUSTOMER_HOME',
      NOW
    ).map(item => item.id),
    ['a', 'b']
  );
});

test('excludes all duplicate valid banner identifiers', () => {
  const banners = [
    createBanner({ id: 'duplicate' }),
    createBanner({ id: 'duplicate' }),
    createBanner({ id: 'unique' }),
  ];

  assert.deepEqual(
    getActivePromotionalBanners(
      banners,
      'CUSTOMER_HOME',
      NOW
    ).map(item => item.id),
    ['unique']
  );
});

test('filters malformed banner entries', () => {
  assert.equal(
    getActivePromotionalBanners(
      [null, {}, createBanner()],
      'CUSTOMER_HOME',
      NOW
    ).length,
    1
  );
});

test('handles invalid banner collections safely', () => {
  assert.deepEqual(
    getActivePromotionalBanners(
      null,
      'CUSTOMER_HOME',
      NOW
    ),
    []
  );
});

test('does not mutate the original banner collection', () => {
  const banners = [
    createBanner({ id: 'b', displayOrder: 2 }),
    createBanner({ id: 'a', displayOrder: 1 }),
  ];

  const original = structuredClone(banners);

  getActivePromotionalBanners(
    banners,
    'CUSTOMER_HOME',
    NOW
  );

  assert.deepEqual(banners, original);
});

// Discount validation

const validDiscounts = [
  {
    type: 'PERCENTAGE',
    percentage: 10,
  },
  {
    type: 'PERCENTAGE',
    percentage: 12.5,
    maximumDiscountMinor: 5000,
  },
  {
    type: 'PERCENTAGE',
    percentage: 100,
  },
  {
    type: 'FIXED_AMOUNT',
    amountMinor: 5000,
    currency: 'INR',
  },
];

for (const discount of validDiscounts) {
  test(
    `accepts discount ${JSON.stringify(discount)}`,
    () => {
      assert.equal(
        isOfferDiscount(discount),
        true
      );
    }
  );
}

const invalidDiscounts = [
  null,
  { type: 'UNKNOWN' },
  { type: 'PERCENTAGE', percentage: 0 },
  { type: 'PERCENTAGE', percentage: -10 },
  { type: 'PERCENTAGE', percentage: 101 },
  { type: 'PERCENTAGE', percentage: NaN },
  { type: 'PERCENTAGE', percentage: Infinity },
  { type: 'PERCENTAGE', percentage: '10' },
  {
    type: 'PERCENTAGE',
    percentage: 10,
    maximumDiscountMinor: -100,
  },
  {
    type: 'FIXED_AMOUNT',
    amountMinor: 0,
    currency: 'INR',
  },
  {
    type: 'FIXED_AMOUNT',
    amountMinor: -100,
    currency: 'INR',
  },
  {
    type: 'FIXED_AMOUNT',
    amountMinor: 10.5,
    currency: 'INR',
  },
  {
    type: 'FIXED_AMOUNT',
    amountMinor: Number.MAX_SAFE_INTEGER + 1,
    currency: 'INR',
  },
  {
    type: 'FIXED_AMOUNT',
    amountMinor: 100,
    currency: 'inr',
  },
];

for (const [index, discount] of invalidDiscounts.entries()) {
  test(`rejects invalid discount case ${index + 1}`, () => {
    assert.equal(
      isOfferDiscount(discount),
      false
    );
  });
}

// Booking offer validation

test('accepts a valid booking offer', () => {
  assert.equal(
    isBookingOffer(createOffer()),
    true
  );
});

test('rejects invalid offer identifiers', () => {
  assert.equal(
    isBookingOffer(
      createOffer({ id: 'prototype' })
    ),
    false
  );
});

test('rejects empty offer titles', () => {
  assert.equal(
    isBookingOffer(
      createOffer({ title: '' })
    ),
    false
  );
});

test('rejects invalid offer terms', () => {
  assert.equal(
    isBookingOffer(
      createOffer({ terms: ['Valid term', 123] })
    ),
    false
  );
});

test('rejects sparse offer terms', () => {
  assert.equal(
    isBookingOffer(
      createOffer({ terms: new Array(2) })
    ),
    false
  );
});

test('accepts optional offer terms', () => {
  assert.equal(
    isBookingOffer(
      createOffer({ terms: null })
    ),
    true
  );
});

// Backend eligibility

for (const status of [
  'ELIGIBLE',
  'INELIGIBLE',
  'UNKNOWN',
]) {
  test(`accepts eligibility status ${status}`, () => {
    assert.equal(
      isBookingOfferEligibility(
        createEligibility(status)
      ),
      true
    );
  });
}

test('rejects unsupported eligibility status', () => {
  assert.equal(
    isBookingOfferEligibility(
      createEligibility('INVALID')
    ),
    false
  );
});

test('rejects malformed eligibility reason', () => {
  assert.equal(
    isBookingOfferEligibility({
      ...createEligibility(),
      reason: 123,
    }),
    false
  );
});

test('allows selection of an eligible active offer', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility(),
      NOW
    ),
    true
  );
});

test('prevents selection of an ineligible offer', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility('INELIGIBLE'),
      NOW
    ),
    false
  );
});

test('prevents selection with unknown eligibility', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility('UNKNOWN'),
      NOW
    ),
    false
  );
});

test('prevents selection of inactive offers', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility('ELIGIBLE', {
        active: false,
      }),
      NOW
    ),
    false
  );
});

test('prevents selection of expired offers', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility('ELIGIBLE', {
        endsAt: '2026-12-16T09:00:00Z',
      }),
      NOW
    ),
    false
  );
});

test('prevents selection of upcoming offers', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility('ELIGIBLE', {
        startsAt: '2026-12-16T12:00:00Z',
      }),
      NOW
    ),
    false
  );
});

test('prevents selection of unsupported currencies', () => {
  assert.equal(
    isBookingOfferSelectable(
      createEligibility('ELIGIBLE', {
        discount: {
          type: 'FIXED_AMOUNT',
          amountMinor: 5000,
          currency: 'USD',
        },
      }),
      NOW
    ),
    false
  );
});

// Offer collection filtering

test('retains active offers regardless of eligibility status', () => {
  const offers = [
    createEligibility('ELIGIBLE', { id: 'a' }),
    createEligibility('INELIGIBLE', { id: 'b' }),
    createEligibility('UNKNOWN', { id: 'c' }),
  ];

  assert.equal(
    getAvailableBookingOffers(offers, NOW).length,
    3
  );
});

test('returns only selectable eligible offers', () => {
  const offers = [
    createEligibility('ELIGIBLE', { id: 'a' }),
    createEligibility('INELIGIBLE', { id: 'b' }),
    createEligibility('UNKNOWN', { id: 'c' }),
  ];

  assert.deepEqual(
    getEligibleBookingOffers(
      offers,
      NOW
    ).map(item => item.offer.id),
    ['a']
  );
});

test('excludes duplicate valid offer identifiers', () => {
  const offers = [
    createEligibility('ELIGIBLE', { id: 'duplicate' }),
    createEligibility('INELIGIBLE', { id: 'duplicate' }),
    createEligibility('ELIGIBLE', { id: 'unique' }),
  ];

  assert.deepEqual(
    getAvailableBookingOffers(
      offers,
      NOW
    ).map(item => item.offer.id),
    ['unique']
  );
});

test('filters unsupported fixed-amount currencies', () => {
  const offers = [
    createEligibility('ELIGIBLE', {
      id: 'usd',
      discount: {
        type: 'FIXED_AMOUNT',
        amountMinor: 5000,
        currency: 'USD',
      },
    }),
    createEligibility('ELIGIBLE', {
      id: 'inr',
      discount: {
        type: 'FIXED_AMOUNT',
        amountMinor: 5000,
        currency: 'INR',
      },
    }),
  ];

  assert.deepEqual(
    getAvailableBookingOffers(
      offers,
      NOW
    ).map(item => item.offer.id),
    ['inr']
  );
});

test('sorts available offers by order and identifier', () => {
  const offers = [
    createEligibility('ELIGIBLE', {
      id: 'c',
      displayOrder: 2,
    }),
    createEligibility('ELIGIBLE', {
      id: 'b',
      displayOrder: 1,
    }),
    createEligibility('ELIGIBLE', {
      id: 'a',
      displayOrder: 1,
    }),
  ];

  assert.deepEqual(
    getAvailableBookingOffers(
      offers,
      NOW
    ).map(item => item.offer.id),
    ['a', 'b', 'c']
  );
});

test('handles invalid offer collections', () => {
  assert.deepEqual(
    getAvailableBookingOffers(null, NOW),
    []
  );
});

test('does not mutate the original offer collection', () => {
  const offers = [
    createEligibility('ELIGIBLE', {
      id: 'b',
      displayOrder: 2,
    }),
    createEligibility('ELIGIBLE', {
      id: 'a',
      displayOrder: 1,
    }),
  ];

  const original = structuredClone(offers);

  getAvailableBookingOffers(offers, NOW);

  assert.deepEqual(offers, original);
});

// Selected offer resolution

test('preserves a valid selected offer', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'offer-001',
      [createEligibility()],
      NOW
    ),
    'offer-001'
  );
});

test('does not automatically select an offer', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      null,
      [createEligibility()],
      NOW
    ),
    null
  );
});

test('removes an unknown selected offer', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'missing-offer',
      [createEligibility()],
      NOW
    ),
    null
  );
});

test('removes a newly ineligible selected offer', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'offer-001',
      [createEligibility('INELIGIBLE')],
      NOW
    ),
    null
  );
});

test('removes selected offers with unknown eligibility', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'offer-001',
      [createEligibility('UNKNOWN')],
      NOW
    ),
    null
  );
});

test('removes an expired selected offer', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'offer-001',
      [
        createEligibility('ELIGIBLE', {
          endsAt: '2026-12-16T09:00:00Z',
        }),
      ],
      NOW
    ),
    null
  );
});

test('removes duplicate selected offer identifiers', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'offer-001',
      [
        createEligibility(),
        createEligibility(),
      ],
      NOW
    ),
    null
  );
});

test('removes selection when offer collection is unavailable', () => {
  assert.equal(
    resolveSelectedBookingOffer(
      'offer-001',
      null,
      NOW
    ),
    null
  );
});