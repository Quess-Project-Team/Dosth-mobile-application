import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateBookingConfirmation,
  canConfirmDynamicBooking,
  isValidBookingIdempotencyKey,
  prepareDynamicBookingConfirmation,
} from '../src/utils/dynamicBookingConfirmation.ts';

import {
  createQuoteRequestSnapshot,
  acceptDynamicQuoteResponse,
} from '../src/utils/dynamicQuoteSnapshot.ts';

const NOW = Date.parse('2026-12-16T10:05:00Z');

const IDEMPOTENCY_KEY =
  'booking-attempt-00000001';

const createConfig = () => ({
  schemaVersion: 1,
  categoryId: 10,
  taskId: 20,
  pricingModel: 'HOURLY',
  supportsInstant: true,
  supportsScheduled: true,

  duration: {
    minimum: 1,
    maximum: 8,
    step: 1,
    defaultValue: 2,
    unitLabel: 'hours',
  },

  fields: [
    {
      id: 'instructions',
      label: 'Instructions',
      type: 'TEXT',
      required: true,
      maxLength: 200,
    },
  ],
});

const createRequest = () => ({
  bookingDraft: {
    categoryId: 10,
    taskId: 20,
    schemaVersion: 1,
    durationHours: 2,

    fieldValues: {
      instructions: 'Sample instructions',
    },
  },

  bookingMode: 'INSTANT',
  addressText: 'Sample test address',
  latitude: 20,
  longitude: 85,
});

const createQuote = (overrides = {}) => ({
  quoteId: 'quote-001',
  schemaVersion: 1,
  categoryId: 10,
  taskId: 20,
  pricingModel: 'HOURLY',
  bookingMode: 'INSTANT',
  createdAt: '2026-12-16T10:00:00Z',
  expiresAt: '2026-12-16T10:10:00Z',

  breakdown: {
    currency: 'INR',
    subtotalMinor: 60000,
    feeMinor: 2000,
    taxMinor: 1000,
    discountMinor: 0,
    totalMinor: 63000,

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
    ],
  },

  ...overrides,
});

const createContext = () => {
  const config = createConfig();
  const request = createRequest();

  const snapshot = acceptDynamicQuoteResponse(
    createQuote(),
    createQuoteRequestSnapshot(
      1,
      request,
      config.pricingModel
    ),
    1,
    request,
    config.pricingModel,
    NOW
  );

  assert.ok(snapshot);

  return {
    config,
    request,
    snapshot,
    latestRequestId: 1,
    isSubmitting: false,
    now: NOW,
  };
};

const assertRejected = (
  context,
  expectedCode
) => {
  const result =
    validateBookingConfirmation(context);

  assert.equal(result.valid, false);
  assert.equal(result.code, expectedCode);
  assert.ok(result.message);
};

const refreshSnapshot = (
  context,
  quote = createQuote({
    bookingMode: context.request.bookingMode,
  })
) => {
  context.snapshot =
    acceptDynamicQuoteResponse(
      quote,
      createQuoteRequestSnapshot(
        context.latestRequestId,
        context.request,
        context.config.pricingModel
      ),
      context.latestRequestId,
      context.request,
      context.config.pricingModel,
      context.now
    );

  assert.ok(context.snapshot);
};

// Valid confirmation

test('allows valid booking confirmation', () => {
  assert.deepEqual(
    validateBookingConfirmation(createContext()),
    { valid: true }
  );
});

test('returns true for a valid confirmation context', () => {
  assert.equal(
    canConfirmDynamicBooking(createContext()),
    true
  );
});

test('rejects confirmation while already submitting', () => {
  const context = createContext();
  context.isSubmitting = true;

  assertRejected(
    context,
    'ALREADY_SUBMITTING'
  );
});

// Configuration and booking details

test('rejects invalid service configuration', () => {
  const context = createContext();
  context.config.schemaVersion = 999;

  assertRejected(
    context,
    'INVALID_CONFIGURATION'
  );
});

test('rejects missing required booking fields', () => {
  const context = createContext();

  context.request.bookingDraft
    .fieldValues.instructions = '';

  assertRejected(
    context,
    'INVALID_BOOKING_DETAILS'
  );
});

test('rejects invalid booking duration', () => {
  const context = createContext();

  context.request.bookingDraft.durationHours = 99;

  assertRejected(
    context,
    'INVALID_BOOKING_DETAILS'
  );
});

test('rejects mismatched service identifiers', () => {
  const context = createContext();

  context.request.bookingDraft.taskId = 999;

  assertRejected(
    context,
    'INVALID_BOOKING_DETAILS'
  );
});

test('rejects missing booking draft', () => {
  const context = createContext();

  context.request.bookingDraft = null;

  assertRejected(
    context,
    'INVALID_BOOKING_DETAILS'
  );
});

// Booking modes

test('rejects unsupported instant booking', () => {
  const context = createContext();

  context.config.supportsInstant = false;

  assertRejected(
    context,
    'INVALID_BOOKING_MODE'
  );
});

test('rejects unsupported scheduled booking', () => {
  const context = createContext();

  context.config.supportsScheduled = false;
  context.request.bookingMode = 'SCHEDULED';

  assertRejected(
    context,
    'INVALID_BOOKING_MODE'
  );
});

test('rejects unknown booking mode', () => {
  const context = createContext();

  context.request.bookingMode = 'UNKNOWN';

  assertRejected(
    context,
    'INVALID_BOOKING_MODE'
  );
});

test('rejects scheduled time on instant booking', () => {
  const context = createContext();

  context.request.scheduledAt =
    '2026-12-17T10:00:00Z';

  assertRejected(
    context,
    'INVALID_SCHEDULE'
  );
});

// Scheduling validation

test('accepts a valid future scheduled booking', () => {
  const context = createContext();

  context.request.bookingMode = 'SCHEDULED';

  context.request.scheduledAt =
    '2026-12-17T10:00:00Z';

  refreshSnapshot(context);

  assert.equal(
    canConfirmDynamicBooking(context),
    true
  );
});

test('accepts a future timestamp with timezone offset', () => {
  const context = createContext();

  context.request.bookingMode = 'SCHEDULED';

  context.request.scheduledAt =
    '2026-12-17T10:00:00+05:30';

  refreshSnapshot(context);

  assert.equal(
    canConfirmDynamicBooking(context),
    true
  );
});

test('accepts a valid future leap-day timestamp', () => {
  const context = createContext();

  context.request.bookingMode = 'SCHEDULED';

  context.request.scheduledAt =
    '2028-02-29T10:00:00Z';

  refreshSnapshot(context);

  assert.equal(
    canConfirmDynamicBooking(context),
    true
  );
});

const invalidSchedules = [
  ['missing time', undefined],
  ['null time', null],
  ['empty time', ''],
  ['invalid text', 'invalid'],
  ['past time', '2026-12-15T10:00:00Z'],
  ['current time', '2026-12-16T10:05:00Z'],
  ['missing timezone', '2026-12-17T10:00:00'],
  ['invalid month', '2027-13-01T10:00:00Z'],
  ['invalid day', '2027-02-30T10:00:00Z'],
  ['non-leap February 29', '2027-02-29T10:00:00Z'],
  ['invalid hour', '2027-01-01T24:00:00Z'],
  ['invalid minute', '2027-01-01T10:60:00Z'],
  ['invalid second', '2027-01-01T10:00:60Z'],
  ['invalid timezone hour', '2027-01-01T10:00:00+15:00'],
  ['invalid timezone minute', '2027-01-01T10:00:00+05:60'],
  ['invalid maximum offset', '2027-01-01T10:00:00+14:30'],
];

for (const [name, scheduledAt] of invalidSchedules) {
  test(`rejects scheduled booking with ${name}`, () => {
    const context = createContext();

    context.request.bookingMode = 'SCHEDULED';
    context.request.scheduledAt = scheduledAt;

    assertRejected(
      context,
      'INVALID_SCHEDULE'
    );
  });
}

// Address validation

test('rejects an empty service address', () => {
  const context = createContext();

  context.request.addressText = '';

  assertRejected(
    context,
    'INVALID_ADDRESS'
  );
});

test('rejects a whitespace-only service address', () => {
  const context = createContext();

  context.request.addressText = '   ';

  assertRejected(
    context,
    'INVALID_ADDRESS'
  );
});

test('rejects a non-string service address', () => {
  const context = createContext();

  context.request.addressText = null;

  assertRejected(
    context,
    'INVALID_ADDRESS'
  );
});

// Existing coordinate validation

const invalidCoordinates = [
  ['latitude above maximum', 91, 85],
  ['latitude below minimum', -91, 85],
  ['longitude above maximum', 20, 181],
  ['longitude below minimum', 20, -181],
  ['NaN latitude', NaN, 85],
  ['infinite longitude', 20, Infinity],
  ['string latitude', '20', 85],
];

for (
  const [name, latitude, longitude]
  of invalidCoordinates
) {
  test(`rejects coordinates with ${name}`, () => {
    const context = createContext();

    context.request.latitude = latitude;
    context.request.longitude = longitude;

    assertRejected(
      context,
      'INVALID_COORDINATES'
    );
  });
}

// Offer validation

const invalidOffers = [
  '',
  '   ',
  ' offer-001 ',
  '__proto__',
  'constructor',
  'prototype',
  null,
  123,
];

for (const offerId of invalidOffers) {
  test(
    `rejects invalid offer ${JSON.stringify(offerId)}`,
    () => {
      const context = createContext();

      context.request.offerId = offerId;

      assertRejected(
        context,
        'INVALID_OFFER'
      );
    }
  );
}

// Quote validation

test('rejects a missing quote snapshot', () => {
  const context = createContext();

  context.snapshot = null;

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects an expired quote', () => {
  const context = createContext();

  context.now = Date.parse(
    '2026-12-16T10:10:00Z'
  );

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects an outdated quote request identifier', () => {
  const context = createContext();

  context.latestRequestId = 2;

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects a quote after duration changes', () => {
  const context = createContext();

  context.request.bookingDraft.durationHours = 3;

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects a quote after address changes', () => {
  const context = createContext();

  context.request.addressText =
    'Updated test address';

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects a quote after service requirements change', () => {
  const context = createContext();

  context.request.bookingDraft
    .fieldValues.instructions =
      'Updated instructions';

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects a quote after offer selection changes', () => {
  const context = createContext();

  context.request.offerId = 'offer-002';

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects a malformed quote breakdown', () => {
  const context = createContext();

  context.snapshot.quote.breakdown.totalMinor = 1;

  assertRejected(
    context,
    'INVALID_QUOTE'
  );
});

test('rejects unsupported quote currency', () => {
  const context = createContext();

  context.snapshot.quote.breakdown.currency = 'USD';

  assertRejected(
    context,
    'UNSUPPORTED_CURRENCY'
  );
});

test('rejects invalid current time', () => {
  const context = createContext();

  context.now = NaN;

  assertRejected(
    context,
    'INVALID_CURRENT_TIME'
  );
});

// Idempotency key validation

test('accepts a valid idempotency key', () => {
  assert.equal(
    isValidBookingIdempotencyKey(IDEMPOTENCY_KEY),
    true
  );
});

test('accepts a UUID-format idempotency key', () => {
  assert.equal(
    isValidBookingIdempotencyKey(
      '550e8400-e29b-41d4-a716-446655440000'
    ),
    true
  );
});

test('accepts minimum and maximum key lengths', () => {
  assert.equal(
    isValidBookingIdempotencyKey('a'.repeat(16)),
    true
  );

  assert.equal(
    isValidBookingIdempotencyKey('a'.repeat(128)),
    true
  );
});

const invalidKeys = [
  '',
  'short',
  'a'.repeat(15),
  'a'.repeat(129),
  'invalid key with spaces',
  'invalid/key/00000001',
  '_invalid-start-000001',
  '-invalid-start-000001',
  null,
  undefined,
  1234567890123456,
];

for (const key of invalidKeys) {
  test(
    `rejects invalid idempotency key ${JSON.stringify(key)}`,
    () => {
      assert.equal(
        isValidBookingIdempotencyKey(key),
        false
      );
    }
  );
}

// Confirmation payload preparation

test('prepares the correct confirmation payload', () => {
  const context = createContext();

  const result =
    prepareDynamicBookingConfirmation(
      context,
      IDEMPOTENCY_KEY
    );

  assert.deepEqual(result, {
    valid: true,

    payload: {
      quoteId: 'quote-001',
      idempotencyKey: IDEMPOTENCY_KEY,
    },
  });
});

test('does not prepare a payload with an invalid key', () => {
  const result =
    prepareDynamicBookingConfirmation(
      createContext(),
      'invalid'
    );

  assert.equal(result.valid, false);

  assert.equal(
    result.code,
    'INVALID_IDEMPOTENCY_KEY'
  );

  assert.equal('payload' in result, false);
});

test('does not prepare a payload for an expired quote', () => {
  const context = createContext();

  context.now = Date.parse(
    '2026-12-16T10:10:00Z'
  );

  const result =
    prepareDynamicBookingConfirmation(
      context,
      IDEMPOTENCY_KEY
    );

  assert.equal(result.valid, false);
  assert.equal(result.code, 'INVALID_QUOTE');
  assert.equal('payload' in result, false);
});

test('does not prepare a payload while submitting', () => {
  const context = createContext();

  context.isSubmitting = true;

  const result =
    prepareDynamicBookingConfirmation(
      context,
      IDEMPOTENCY_KEY
    );

  assert.equal(result.valid, false);
  assert.equal(result.code, 'ALREADY_SUBMITTING');
  assert.equal('payload' in result, false);
});

test('preserves the same key when preparing a retry', () => {
  const context = createContext();

  const first =
    prepareDynamicBookingConfirmation(
      context,
      IDEMPOTENCY_KEY
    );

  const retry =
    prepareDynamicBookingConfirmation(
      context,
      IDEMPOTENCY_KEY
    );

  assert.deepEqual(first, retry);
});

test('does not mutate the confirmation context', () => {
  const context = createContext();

  const original = structuredClone(context);

  prepareDynamicBookingConfirmation(
    context,
    IDEMPOTENCY_KEY
  );

  assert.deepEqual(context, original);
});

test('returns false when confirmation is unavailable', () => {
  const context = createContext();

  context.snapshot = null;

  assert.equal(
    canConfirmDynamicBooking(context),
    false
  );
});