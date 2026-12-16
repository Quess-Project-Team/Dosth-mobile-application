import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createQuoteRequestFingerprint,
  createQuoteRequestSnapshot,
  isCurrentQuoteRequest,
  acceptDynamicQuoteResponse,
  isQuoteSnapshotUsable,
} from '../src/utils/dynamicQuoteSnapshot.ts';

const NOW = Date.parse('2026-12-16T10:05:00Z');
const EXPIRED = Date.parse('2026-12-16T10:10:00Z');
const MODEL = 'HOURLY';

const createRequest = () => ({
  bookingDraft: {
    categoryId: 10,
    taskId: 20,
    schemaVersion: 1,
    durationHours: 2,
    fieldValues: {
      instructions: 'Sample instructions',
      rooms: 3,
      supplies: true,
      extras: ['windows', 'balcony'],
      optional: null,
    },
  },
  bookingMode: 'INSTANT',
  addressText: 'Sample test address',
  latitude: 20,
  longitude: 85,
  offerId: 'offer-001',
});

const createQuote = (overrides = {}) => ({
  quoteId: 'quote-001',
  schemaVersion: 1,
  categoryId: 10,
  taskId: 20,
  pricingModel: MODEL,
  bookingMode: 'INSTANT',
  createdAt: '2026-12-16T10:00:00Z',
  expiresAt: '2026-12-16T10:10:00Z',

  breakdown: {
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
  },

  appliedOffer: {
    id: 'offer-001',
    title: 'Sample offer',
    discountMinor: 5000,
  },

  ...overrides,
});

// Fingerprint consistency

test('creates identical fingerprints for identical requests', () => {
  assert.equal(
    createQuoteRequestFingerprint(createRequest(), MODEL),
    createQuoteRequestFingerprint(createRequest(), MODEL)
  );
});

test('ignores dynamic field key ordering', () => {
  const first = createRequest();
  const second = createRequest();

  second.bookingDraft.fieldValues =
    Object.fromEntries(
      Object.entries(
        second.bookingDraft.fieldValues
      ).reverse()
    );

  assert.equal(
    createQuoteRequestFingerprint(first, MODEL),
    createQuoteRequestFingerprint(second, MODEL)
  );
});

test('does not mutate the original request', () => {
  const request = createRequest();
  const original = structuredClone(request);

  createQuoteRequestFingerprint(request, MODEL);

  assert.deepEqual(request, original);
});

test('detects pricing model changes', () => {
  const request = createRequest();

  assert.notEqual(
    createQuoteRequestFingerprint(request, 'HOURLY'),
    createQuoteRequestFingerprint(request, 'FIXED')
  );
});

// Booking requirement changes

const requestChanges = [
  [
    'category',
    request => {
      request.bookingDraft.categoryId = 11;
    },
  ],
  [
    'task',
    request => {
      request.bookingDraft.taskId = 21;
    },
  ],
  [
    'schema version',
    request => {
      request.bookingDraft.schemaVersion = 2;
    },
  ],
  [
    'duration',
    request => {
      request.bookingDraft.durationHours = 3;
    },
  ],
  [
    'quantity',
    request => {
      request.bookingDraft.quantity = 5;
    },
  ],
  [
    'package',
    request => {
      request.bookingDraft.packageId = 'package-002';
    },
  ],
  [
    'text field',
    request => {
      request.bookingDraft.fieldValues.instructions =
        'Updated instructions';
    },
  ],
  [
    'numeric field',
    request => {
      request.bookingDraft.fieldValues.rooms = 4;
    },
  ],
  [
    'boolean field',
    request => {
      request.bookingDraft.fieldValues.supplies = false;
    },
  ],
  [
    'multiple selection field',
    request => {
      request.bookingDraft.fieldValues.extras.push(
        'kitchen'
      );
    },
  ],
  [
    'multiple selection ordering',
    request => {
      request.bookingDraft.fieldValues.extras.reverse();
    },
  ],
  [
    'optional field',
    request => {
      request.bookingDraft.fieldValues.optional =
        'New value';
    },
  ],
  [
    'added dynamic field',
    request => {
      request.bookingDraft.fieldValues.newField =
        'New answer';
    },
  ],
  [
    'removed dynamic field',
    request => {
      delete request.bookingDraft.fieldValues.rooms;
    },
  ],
  [
    'booking mode',
    request => {
      request.bookingMode = 'SCHEDULED';
    },
  ],
  [
    'scheduled time',
    request => {
      request.scheduledAt =
        '2026-12-17T10:00:00Z';
    },
  ],
  [
    'address',
    request => {
      request.addressText = 'Updated test address';
    },
  ],
  [
    'latitude',
    request => {
      request.latitude = 21;
    },
  ],
  [
    'longitude',
    request => {
      request.longitude = 86;
    },
  ],
  [
    'selected offer',
    request => {
      request.offerId = 'offer-002';
    },
  ],
  [
    'removed offer',
    request => {
      delete request.offerId;
    },
  ],
];

for (const [name, change] of requestChanges) {
  test(`invalidates snapshot after ${name} changes`, () => {
    const request = createRequest();

    const snapshot = createQuoteRequestSnapshot(
      1,
      request,
      MODEL
    );

    change(request);

    assert.equal(
      isCurrentQuoteRequest(
        snapshot,
        1,
        request,
        MODEL
      ),
      false
    );
  });
}

// Request snapshot validation

test('creates a valid request snapshot', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(snapshot.requestId, 1);

  assert.equal(
    snapshot.fingerprint,
    createQuoteRequestFingerprint(request, MODEL)
  );
});

test('rejects invalid request identifiers', () => {
  for (const requestId of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    assert.throws(
      () => createQuoteRequestSnapshot(
        requestId,
        createRequest(),
        MODEL
      ),
      /Invalid quote request identifier/
    );
  }
});

test('recognizes the current matching request', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      1,
      request,
      MODEL
    ),
    true
  );
});

test('rejects outdated request identifiers', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      2,
      request,
      MODEL
    ),
    false
  );
});

test('rejects invalid latest request identifiers', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  for (const latestRequestId of [
    0,
    -1,
    NaN,
    Infinity,
    1.5,
  ]) {
    assert.equal(
      isCurrentQuoteRequest(
        snapshot,
        latestRequestId,
        request,
        MODEL
      ),
      false
    );
  }
});

test('rejects a snapshot for another pricing model', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      1,
      request,
      'FIXED'
    ),
    false
  );
});

// Backend response acceptance

test('accepts the latest valid backend quote', () => {
  const request = createRequest();
  const quote = createQuote();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  const accepted = acceptDynamicQuoteResponse(
    quote,
    snapshot,
    1,
    request,
    MODEL,
    NOW
  );

  assert.ok(accepted);
  assert.equal(accepted.quote, quote);
  assert.deepEqual(accepted.request, snapshot);
  assert.notEqual(accepted.request, snapshot);
});

test('rejects a late response from an older request', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(
    acceptDynamicQuoteResponse(
      createQuote(),
      snapshot,
      2,
      request,
      MODEL,
      NOW
    ),
    null
  );
});

test('rejects responses after booking inputs change', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  request.bookingDraft.durationHours = 4;

  assert.equal(
    acceptDynamicQuoteResponse(
      createQuote(),
      snapshot,
      1,
      request,
      MODEL,
      NOW
    ),
    null
  );
});

test('rejects malformed backend responses', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  for (const response of [
    null,
    undefined,
    {},
    [],
    'invalid',
  ]) {
    assert.equal(
      acceptDynamicQuoteResponse(
        response,
        snapshot,
        1,
        request,
        MODEL,
        NOW
      ),
      null
    );
  }
});

test('rejects expired backend quotes', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(
    acceptDynamicQuoteResponse(
      createQuote(),
      snapshot,
      1,
      request,
      MODEL,
      EXPIRED
    ),
    null
  );
});

test('rejects backend quotes for another service', () => {
  const request = createRequest();

  const snapshot = createQuoteRequestSnapshot(
    1,
    request,
    MODEL
  );

  assert.equal(
    acceptDynamicQuoteResponse(
      createQuote({ taskId: 999 }),
      snapshot,
      1,
      request,
      MODEL,
      NOW
    ),
    null
  );
});

// Confirmation-time validation

const createAcceptedSnapshot = request =>
  acceptDynamicQuoteResponse(
    createQuote(),
    createQuoteRequestSnapshot(
      1,
      request,
      MODEL
    ),
    1,
    request,
    MODEL,
    NOW
  );

test('allows a valid current quote snapshot', () => {
  const request = createRequest();

  assert.equal(
    isQuoteSnapshotUsable(
      createAcceptedSnapshot(request),
      1,
      request,
      MODEL,
      NOW
    ),
    true
  );
});

test('rejects a missing quote snapshot', () => {
  assert.equal(
    isQuoteSnapshotUsable(
      null,
      1,
      createRequest(),
      MODEL,
      NOW
    ),
    false
  );
});

test('rejects a snapshot after quote expiration', () => {
  const request = createRequest();
  const snapshot = createAcceptedSnapshot(request);

  assert.equal(
    isQuoteSnapshotUsable(
      snapshot,
      1,
      request,
      MODEL,
      EXPIRED
    ),
    false
  );
});

test('rejects a snapshot after customer edits', () => {
  const request = createRequest();
  const snapshot = createAcceptedSnapshot(request);

  request.bookingDraft.durationHours = 5;

  assert.equal(
    isQuoteSnapshotUsable(
      snapshot,
      1,
      request,
      MODEL,
      NOW
    ),
    false
  );
});

test('rejects a snapshot after a newer request starts', () => {
  const request = createRequest();
  const snapshot = createAcceptedSnapshot(request);

  assert.equal(
    isQuoteSnapshotUsable(
      snapshot,
      2,
      request,
      MODEL,
      NOW
    ),
    false
  );
});

test('rejects a quote after its breakdown becomes invalid', () => {
  const request = createRequest();
  const snapshot = createAcceptedSnapshot(request);

  assert.ok(snapshot);

  snapshot.quote.breakdown.totalMinor = 1;

  assert.equal(
    isQuoteSnapshotUsable(
      snapshot,
      1,
      request,
      MODEL,
      NOW
    ),
    false
  );
});

test('rejects an older quote even after inputs are restored', () => {
  const request = createRequest();
  const snapshot = createAcceptedSnapshot(request);

  request.bookingDraft.durationHours = 3;
  request.bookingDraft.durationHours = 2;

  assert.equal(
    isQuoteSnapshotUsable(
      snapshot,
      3,
      request,
      MODEL,
      NOW
    ),
    false
  );
});