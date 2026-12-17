import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isDynamicPriceBreakdown,
  isDynamicBookingQuote,
  parseDynamicBookingQuote,
  isQuoteExpired,
  getQuoteRemainingMilliseconds,
  doesQuoteMatchRequest,
  isQuoteUsable,
} from '../src/utils/dynamicQuoteValidation.ts';

const NOW = Date.parse('2026-12-16T10:05:00Z');

const createBreakdown = () => ({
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
      label: 'Service charge',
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
      label: 'Discount',
      amountMinor: 5000,
    },
  ],
});

const createQuote = (overrides = {}) => ({
  quoteId: 'quote-test-001',
  schemaVersion: 1,
  categoryId: 10,
  taskId: 20,
  pricingModel: 'HOURLY',
  bookingMode: 'INSTANT',
  createdAt: '2026-12-16T10:00:00Z',
  expiresAt: '2026-12-16T10:10:00Z',
  breakdown: createBreakdown(),
  appliedOffer: {
    id: 'offer-test-001',
    title: 'Sample offer',
    discountMinor: 5000,
  },
  ...overrides,
});

const createRequest = (overrides = {}) => ({
  bookingDraft: {
    categoryId: 10,
    taskId: 20,
    schemaVersion: 1,
    durationHours: 2,
    fieldValues: {},
  },
  bookingMode: 'INSTANT',
  addressText: 'Sample test address',
  latitude: 20,
  longitude: 85,
  offerId: 'offer-test-001',
  ...overrides,
});

// Price breakdown validation

test('accepts a valid price breakdown', () => {
  assert.equal(
    isDynamicPriceBreakdown(createBreakdown()),
    true
  );
});

test('rejects malformed price breakdowns', () => {
  for (const value of [null, undefined, [], {}, 'invalid']) {
    assert.equal(isDynamicPriceBreakdown(value), false);
  }
});

test('rejects invalid currency format', () => {
  for (const currency of ['inr', 'IN', '123', '', null]) {
    assert.equal(
      isDynamicPriceBreakdown({
        ...createBreakdown(),
        currency,
      }),
      false
    );
  }
});

test('rejects negative monetary amounts', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      ...createBreakdown(),
      subtotalMinor: -100,
    }),
    false
  );
});

test('rejects fractional monetary amounts', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      ...createBreakdown(),
      feeMinor: 10.5,
    }),
    false
  );
});

test('rejects unsafe monetary amounts', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      ...createBreakdown(),
      subtotalMinor: Number.MAX_SAFE_INTEGER + 1,
    }),
    false
  );
});

test('rejects non-finite monetary amounts', () => {
  for (const amount of [NaN, Infinity, -Infinity]) {
    assert.equal(
      isDynamicPriceBreakdown({
        ...createBreakdown(),
        totalMinor: amount,
      }),
      false
    );
  }
});

test('rejects incorrect total amounts', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      ...createBreakdown(),
      totalMinor: 59000,
    }),
    false
  );
});

test('rejects discounts exceeding gross total', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      ...createBreakdown(),
      discountMinor: 100000,
      totalMinor: 0,
    }),
    false
  );
});

test('rejects empty pricing line items', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      ...createBreakdown(),
      lineItems: [],
    }),
    false
  );
});

test('rejects duplicate pricing line item IDs', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[1].id =
    breakdown.lineItems[0].id;

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('rejects unknown pricing line item types', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[0].type = 'UNKNOWN';

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('rejects negative pricing line items', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[0].amountMinor = -60000;

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('rejects inconsistent service subtotal', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[0].amountMinor = 50000;

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('rejects inconsistent platform fee', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[1].amountMinor = 3000;

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('rejects inconsistent tax amount', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[2].amountMinor = 2000;

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('rejects inconsistent discount amount', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[3].amountMinor = 1000;

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    false
  );
});

test('accepts valid add-on and other charges', () => {
  const breakdown = createBreakdown();

  breakdown.lineItems[0].amountMinor = 50000;

  breakdown.lineItems.push(
    {
      id: 'addon',
      type: 'ADD_ON',
      label: 'Sample add-on',
      amountMinor: 7000,
    },
    {
      id: 'other',
      type: 'OTHER',
      label: 'Other service charge',
      amountMinor: 3000,
    }
  );

  assert.equal(
    isDynamicPriceBreakdown(breakdown),
    true
  );
});

test('accepts a valid zero-total breakdown', () => {
  assert.equal(
    isDynamicPriceBreakdown({
      currency: 'INR',
      subtotalMinor: 0,
      feeMinor: 0,
      taxMinor: 0,
      discountMinor: 0,
      totalMinor: 0,
      lineItems: [
        {
          id: 'service',
          type: 'SERVICE',
          label: 'Service',
          amountMinor: 0,
        },
      ],
    }),
    true
  );
});

// Quote validation

test('accepts a valid booking quote', () => {
  assert.equal(
    isDynamicBookingQuote(createQuote()),
    true
  );
});

test('accepts all four supported pricing models', () => {
  for (const pricingModel of [
    'HOURLY',
    'FIXED',
    'QUANTITY',
    'PACKAGE',
  ]) {
    assert.equal(
      isDynamicBookingQuote(
        createQuote({ pricingModel })
      ),
      true
    );
  }
});

test('rejects malformed quote responses', () => {
  for (const value of [null, undefined, [], {}, 'invalid']) {
    assert.equal(
      isDynamicBookingQuote(value),
      false
    );
  }
});

test('rejects invalid quote identifiers', () => {
  for (const quoteId of [
    '',
    ' ',
    ' quote ',
    '__proto__',
    'constructor',
    'prototype',
  ]) {
    assert.equal(
      isDynamicBookingQuote(
        createQuote({ quoteId })
      ),
      false
    );
  }
});

test('rejects unsupported quote schema versions', () => {
  assert.equal(
    isDynamicBookingQuote(
      createQuote({ schemaVersion: 99 })
    ),
    false
  );
});

test('rejects invalid category and task IDs', () => {
  for (const id of [0, -1, 1.5, NaN, '10']) {
    assert.equal(
      isDynamicBookingQuote(
        createQuote({ categoryId: id })
      ),
      false
    );

    assert.equal(
      isDynamicBookingQuote(
        createQuote({ taskId: id })
      ),
      false
    );
  }
});

test('rejects unsupported pricing models', () => {
  assert.equal(
    isDynamicBookingQuote(
      createQuote({ pricingModel: 'UNKNOWN' })
    ),
    false
  );
});

test('rejects unsupported booking modes', () => {
  assert.equal(
    isDynamicBookingQuote(
      createQuote({ bookingMode: 'UNKNOWN' })
    ),
    false
  );
});

test('accepts scheduled booking quotes', () => {
  assert.equal(
    isDynamicBookingQuote(
      createQuote({ bookingMode: 'SCHEDULED' })
    ),
    true
  );
});

test('rejects invalid quote timestamps', () => {
  for (const expiresAt of [
    '',
    'invalid',
    '2026-12-16',
    '2026-12-16T10:10:00',
  ]) {
    assert.equal(
      isDynamicBookingQuote(
        createQuote({ expiresAt })
      ),
      false
    );
  }
});

test('rejects expiration before or equal to creation', () => {
  for (const expiresAt of [
    '2026-12-16T09:59:00Z',
    '2026-12-16T10:00:00Z',
  ]) {
    assert.equal(
      isDynamicBookingQuote(
        createQuote({ expiresAt })
      ),
      false
    );
  }
});

test('rejects quotes with invalid price breakdowns', () => {
  assert.equal(
    isDynamicBookingQuote(
      createQuote({ breakdown: null })
    ),
    false
  );
});

test('accepts quotes without an applied offer', () => {
  for (const appliedOffer of [undefined, null]) {
    assert.equal(
      isDynamicBookingQuote(
        createQuote({ appliedOffer })
      ),
      true
    );
  }
});

test('rejects invalid applied offer discounts', () => {
  for (const discountMinor of [-1, 0, 5001, 1.5]) {
    const quote = createQuote();

    quote.appliedOffer.discountMinor =
      discountMinor;

    assert.equal(
      isDynamicBookingQuote(quote),
      false
    );
  }
});

test('rejects malformed applied offers', () => {
  assert.equal(
    isDynamicBookingQuote(
      createQuote({ appliedOffer: {} })
    ),
    false
  );
});

test('runtime parser accepts valid quotes', () => {
  const quote = createQuote();

  assert.equal(
    parseDynamicBookingQuote(quote),
    quote
  );
});

test('runtime parser rejects invalid quotes', () => {
  assert.equal(
    parseDynamicBookingQuote({}),
    null
  );
});

// Quote expiration

test('recognizes a quote before expiration', () => {
  assert.equal(
    isQuoteExpired(createQuote(), NOW),
    false
  );
});

test('recognizes an expired quote', () => {
  assert.equal(
    isQuoteExpired(
      createQuote(),
      Date.parse('2026-12-16T10:11:00Z')
    ),
    true
  );
});

test('expires a quote at the exact expiry boundary', () => {
  assert.equal(
    isQuoteExpired(
      createQuote(),
      Date.parse('2026-12-16T10:10:00Z')
    ),
    true
  );
});

test('treats invalid expiration timestamps as expired', () => {
  assert.equal(
    isQuoteExpired(
      createQuote({ expiresAt: 'invalid' }),
      NOW
    ),
    true
  );
});

test('calculates remaining quote lifetime', () => {
  assert.equal(
    getQuoteRemainingMilliseconds(
      createQuote(),
      NOW
    ),
    300000
  );
});

test('returns zero remaining time for expired quotes', () => {
  assert.equal(
    getQuoteRemainingMilliseconds(
      createQuote(),
      Date.parse('2026-12-16T10:11:00Z')
    ),
    0
  );
});

test('handles invalid current timestamps safely', () => {
  assert.equal(
    isQuoteExpired(createQuote(), NaN),
    true
  );

  assert.equal(
    getQuoteRemainingMilliseconds(
      createQuote(),
      NaN
    ),
    0
  );
});

// Request matching

test('accepts a quote matching its request', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote(),
      createRequest(),
      'HOURLY'
    ),
    true
  );
});

test('rejects mismatched category IDs', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote({ categoryId: 99 }),
      createRequest(),
      'HOURLY'
    ),
    false
  );
});

test('rejects mismatched task IDs', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote({ taskId: 99 }),
      createRequest(),
      'HOURLY'
    ),
    false
  );
});

test('rejects mismatched pricing models', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote(),
      createRequest(),
      'PACKAGE'
    ),
    false
  );
});

test('rejects mismatched booking modes', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote(),
      createRequest({
        bookingMode: 'SCHEDULED',
      }),
      'HOURLY'
    ),
    false
  );
});

test('rejects mismatched requested offers', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote(),
      createRequest({
        offerId: 'different-offer',
      }),
      'HOURLY'
    ),
    false
  );
});

test('rejects missing explicitly requested offers', () => {
  assert.equal(
    doesQuoteMatchRequest(
      createQuote({ appliedOffer: null }),
      createRequest(),
      'HOURLY'
    ),
    false
  );
});

// Combined quote usability

test('accepts a valid matching unexpired quote', () => {
  assert.equal(
    isQuoteUsable(
      createQuote(),
      createRequest(),
      'HOURLY',
      NOW
    ),
    true
  );
});

test('rejects expired quotes for booking confirmation', () => {
  assert.equal(
    isQuoteUsable(
      createQuote(),
      createRequest(),
      'HOURLY',
      Date.parse('2026-12-16T10:11:00Z')
    ),
    false
  );
});

test('rejects malformed quotes for booking confirmation', () => {
  assert.equal(
    isQuoteUsable(
      null,
      createRequest(),
      'HOURLY',
      NOW
    ),
    false
  );
});

test('rejects mismatched quotes for booking confirmation', () => {
  assert.equal(
    isQuoteUsable(
      createQuote({ taskId: 999 }),
      createRequest(),
      'HOURLY',
      NOW
    ),
    false
  );
});