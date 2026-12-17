import test from 'node:test';
import assert from 'node:assert/strict';

import {
  reconcileBookingOfferSelection,
  changeBookingOfferSelection,
  applyOfferSelectionToQuoteRequest,
  isSelectedBookingOfferValid,
  resetOfferSelectionForBookingChange,
} from '../src/utils/dynamicOfferSelection.ts';

import {
  createQuoteRequestFingerprint,
  createQuoteRequestSnapshot,
  isCurrentQuoteRequest,
} from '../src/utils/dynamicQuoteSnapshot.ts';

const NOW = Date.parse(
  '2026-12-16T10:00:00Z'
);

const createOffer = (
  id = 'offer-001',
  status = 'ELIGIBLE',
  overrides = {}
) => ({
  status,
  offer: {
    id,
    title: 'Sample booking offer',
    active: true,
    startsAt: '2026-12-15T00:00:00Z',
    endsAt: '2026-12-17T00:00:00Z',
    discount: {
      type: 'PERCENTAGE',
      percentage: 10,
    },
    ...overrides,
  },
});

const createContext = (
  selectedOfferId = null,
  items = [
    createOffer('offer-001'),
    createOffer('offer-002'),
  ]
) => ({
  selectedOfferId,
  offersState: {
    status: 'READY',
    items,
  },
  now: NOW,
});

const createRequest = () => ({
  bookingDraft: {
    categoryId: 10,
    taskId: 20,
    schemaVersion: 1,
    durationHours: 2,
    fieldValues: {},
  },
  bookingMode: 'INSTANT',
  addressText: 'Sample address',
  latitude: 20,
  longitude: 85,
});

// Offer selection

test('selects an eligible offer', () => {
  const result = changeBookingOfferSelection(
    createContext(),
    'offer-001'
  );

  assert.deepEqual(result, {
    accepted: true,
    selectedOfferId: 'offer-001',
    quoteInvalidated: true,
  });
});

test('switches to another eligible offer', () => {
  const result = changeBookingOfferSelection(
    createContext('offer-001'),
    'offer-002'
  );

  assert.deepEqual(result, {
    accepted: true,
    selectedOfferId: 'offer-002',
    quoteInvalidated: true,
  });
});

test('preserves quote when selecting the same valid offer', () => {
  const result = changeBookingOfferSelection(
    createContext('offer-001'),
    'offer-001'
  );

  assert.deepEqual(result, {
    accepted: true,
    selectedOfferId: 'offer-001',
    quoteInvalidated: false,
  });
});

test('removes selected offer and invalidates quote', () => {
  const result = changeBookingOfferSelection(
    createContext('offer-001'),
    null
  );

  assert.deepEqual(result, {
    accepted: true,
    selectedOfferId: null,
    quoteInvalidated: true,
  });
});

test('preserves quote when continuing without an offer', () => {
  const result = changeBookingOfferSelection(
    createContext(),
    null
  );

  assert.deepEqual(result, {
    accepted: true,
    selectedOfferId: null,
    quoteInvalidated: false,
  });
});

// Invalid offer selection

for (const status of [
  'INELIGIBLE',
  'UNKNOWN',
]) {
  test(`rejects offer with ${status} status`, () => {
    const context = createContext(
      null,
      [createOffer('offer-001', status)]
    );

    const result =
      changeBookingOfferSelection(
        context,
        'offer-001'
      );

    assert.equal(result.accepted, false);
    assert.equal(
      result.code,
      'OFFER_NOT_ELIGIBLE'
    );
    assert.equal(result.selectedOfferId, null);
    assert.equal(result.quoteInvalidated, false);
  });
}

const invalidOfferCases = [
  [
    'inactive',
    { active: false },
  ],
  [
    'expired',
    {
      endsAt: '2026-12-16T09:00:00Z',
    },
  ],
  [
    'upcoming',
    {
      startsAt: '2026-12-16T12:00:00Z',
    },
  ],
  [
    'unsupported currency',
    {
      discount: {
        type: 'FIXED_AMOUNT',
        amountMinor: 5000,
        currency: 'USD',
      },
    },
  ],
];

for (const [name, overrides] of invalidOfferCases) {
  test(`rejects ${name} offer`, () => {
    const context = createContext(
      null,
      [
        createOffer(
          'offer-001',
          'ELIGIBLE',
          overrides
        ),
      ]
    );

    const result =
      changeBookingOfferSelection(
        context,
        'offer-001'
      );

    assert.equal(result.accepted, false);
    assert.equal(
      result.code,
      'OFFER_NOT_ELIGIBLE'
    );
  });
}

for (const id of [
  '',
  'missing-offer',
  '__proto__',
  'constructor',
  'prototype',
  ' offer-001 ',
]) {
  test(`rejects invalid offer ID ${JSON.stringify(id)}`, () => {
    const result =
      changeBookingOfferSelection(
        createContext(),
        id
      );

    assert.equal(result.accepted, false);
    assert.equal(
      result.code,
      'OFFER_NOT_ELIGIBLE'
    );
  });
}

test('rejects duplicate offer identifiers', () => {
  const context = createContext(
    null,
    [
      createOffer('offer-001'),
      createOffer('offer-001'),
    ]
  );

  const result =
    changeBookingOfferSelection(
      context,
      'offer-001'
    );

  assert.equal(result.accepted, false);
  assert.equal(
    result.code,
    'OFFER_NOT_ELIGIBLE'
  );
});

test('preserves valid selection after invalid selection attempt', () => {
  const context = createContext(
    'offer-001',
    [
      createOffer('offer-001'),
      createOffer(
        'offer-002',
        'INELIGIBLE'
      ),
    ]
  );

  const result =
    changeBookingOfferSelection(
      context,
      'offer-002'
    );

  assert.equal(result.accepted, false);
  assert.equal(
    result.selectedOfferId,
    'offer-001'
  );
  assert.equal(result.quoteInvalidated, false);
});

test('clears invalid existing selection after rejected attempt', () => {
  const context = createContext(
    'offer-001',
    [
      createOffer(
        'offer-001',
        'INELIGIBLE'
      ),
      createOffer(
        'offer-002',
        'UNKNOWN'
      ),
    ]
  );

  const result =
    changeBookingOfferSelection(
      context,
      'offer-002'
    );

  assert.equal(result.accepted, false);
  assert.equal(result.selectedOfferId, null);
  assert.equal(result.quoteInvalidated, true);
});

// Unavailable eligibility states

for (const status of [
  'IDLE',
  'LOADING',
  'ERROR',
]) {
  test(`rejects selection when offers are ${status}`, () => {
    const context = {
      ...createContext(),
      offersState: {
        status,
        message: 'Sample error',
      },
    };

    const result =
      changeBookingOfferSelection(
        context,
        'offer-001'
      );

    assert.equal(result.accepted, false);
    assert.equal(
      result.code,
      'OFFERS_UNAVAILABLE'
    );
  });

  test(`removes selected offer when offers are ${status}`, () => {
    const context = {
      ...createContext('offer-001'),
      offersState: {
        status,
        message: 'Sample error',
      },
    };

    assert.deepEqual(
      reconcileBookingOfferSelection(context),
      {
        selectedOfferId: null,
        quoteInvalidated: true,
        selectionRemoved: true,
      }
    );
  });
}

test('allows removal while offers are loading', () => {
  const context = {
    ...createContext('offer-001'),
    offersState: {
      status: 'LOADING',
    },
  };

  assert.deepEqual(
    changeBookingOfferSelection(
      context,
      null
    ),
    {
      accepted: true,
      selectedOfferId: null,
      quoteInvalidated: true,
    }
  );
});

test('rejects selection with invalid current time', () => {
  const result =
    changeBookingOfferSelection(
      {
        ...createContext(),
        now: NaN,
      },
      'offer-001'
    );

  assert.equal(result.accepted, false);
  assert.equal(
    result.code,
    'INVALID_CURRENT_TIME'
  );
});

// Selection reconciliation

test('preserves valid existing selection', () => {
  assert.deepEqual(
    reconcileBookingOfferSelection(
      createContext('offer-001')
    ),
    {
      selectedOfferId: 'offer-001',
      quoteInvalidated: false,
      selectionRemoved: false,
    }
  );
});

test('does not automatically select an offer', () => {
  assert.deepEqual(
    reconcileBookingOfferSelection(
      createContext()
    ),
    {
      selectedOfferId: null,
      quoteInvalidated: false,
      selectionRemoved: false,
    }
  );
});

test('removes selected offer missing from refreshed collection', () => {
  assert.deepEqual(
    reconcileBookingOfferSelection(
      createContext(
        'offer-001',
        [createOffer('offer-002')]
      )
    ),
    {
      selectedOfferId: null,
      quoteInvalidated: true,
      selectionRemoved: true,
    }
  );
});

for (const status of [
  'INELIGIBLE',
  'UNKNOWN',
]) {
  test(`removes selected offer with ${status} eligibility`, () => {
    const result =
      reconcileBookingOfferSelection(
        createContext(
          'offer-001',
          [
            createOffer(
              'offer-001',
              status
            ),
          ]
        )
      );

    assert.equal(result.selectedOfferId, null);
    assert.equal(result.quoteInvalidated, true);
    assert.equal(result.selectionRemoved, true);
  });
}

test('removes selected offer at exact expiry time', () => {
  const result =
    reconcileBookingOfferSelection(
      createContext(
        'offer-001',
        [
          createOffer(
            'offer-001',
            'ELIGIBLE',
            {
              endsAt:
                '2026-12-16T10:00:00Z',
            }
          ),
        ]
      )
    );

  assert.equal(result.selectedOfferId, null);
  assert.equal(result.quoteInvalidated, true);
});

test('removes selection when current time is invalid', () => {
  const result =
    reconcileBookingOfferSelection({
      ...createContext('offer-001'),
      now: Infinity,
    });

  assert.equal(result.selectedOfferId, null);
  assert.equal(result.quoteInvalidated, true);
});

// Confirmation safeguards

test('accepts booking without selected offer', () => {
  assert.equal(
    isSelectedBookingOfferValid(
      createContext()
    ),
    true
  );
});

test('accepts booking with valid selected offer', () => {
  assert.equal(
    isSelectedBookingOfferValid(
      createContext('offer-001')
    ),
    true
  );
});

test('rejects booking with invalid selected offer', () => {
  assert.equal(
    isSelectedBookingOfferValid(
      createContext(
        'offer-001',
        [
          createOffer(
            'offer-001',
            'INELIGIBLE'
          ),
        ]
      )
    ),
    false
  );
});

test('rejects selected offer while eligibility is loading', () => {
  assert.equal(
    isSelectedBookingOfferValid({
      ...createContext('offer-001'),
      offersState: {
        status: 'LOADING',
      },
    }),
    false
  );
});

// Quote request updates

test('adds selected offer to quote request', () => {
  const request = createRequest();

  const updated =
    applyOfferSelectionToQuoteRequest(
      request,
      'offer-001'
    );

  assert.equal(
    updated.offerId,
    'offer-001'
  );

  assert.equal(
    Object.hasOwn(request, 'offerId'),
    false
  );
});

test('replaces existing quote request offer', () => {
  const request = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const updated =
    applyOfferSelectionToQuoteRequest(
      request,
      'offer-002'
    );

  assert.equal(
    updated.offerId,
    'offer-002'
  );

  assert.equal(
    request.offerId,
    'offer-001'
  );
});

test('removes offer property completely', () => {
  const request = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const updated =
    applyOfferSelectionToQuoteRequest(
      request,
      null
    );

  assert.equal(
    Object.hasOwn(updated, 'offerId'),
    false
  );

  assert.equal(
    request.offerId,
    'offer-001'
  );
});

test('preserves all unrelated quote request fields', () => {
  const request = createRequest();

  const updated =
    applyOfferSelectionToQuoteRequest(
      request,
      'offer-001'
    );

  assert.deepEqual(updated, {
    ...request,
    offerId: 'offer-001',
  });
});

test('does not mutate original quote request', () => {
  const request = createRequest();

  const original = structuredClone(request);

  applyOfferSelectionToQuoteRequest(
    request,
    'offer-001'
  );

  assert.deepEqual(request, original);
});

// Booking changes

test('resets offer when booking requirements change', () => {
  assert.deepEqual(
    resetOfferSelectionForBookingChange(
      'offer-001'
    ),
    {
      selectedOfferId: null,
      quoteInvalidated: true,
      refreshEligibility: true,
      selectionRemoved: true,
    }
  );
});

test('refreshes eligibility even without selected offer', () => {
  assert.deepEqual(
    resetOfferSelectionForBookingChange(null),
    {
      selectedOfferId: null,
      quoteInvalidated: true,
      refreshEligibility: true,
      selectionRemoved: false,
    }
  );
});

// Quote fingerprint integration

test('selecting offer changes quote fingerprint', () => {
  const original = createRequest();

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-001'
    );

  assert.notEqual(
    createQuoteRequestFingerprint(
      original,
      'HOURLY'
    ),
    createQuoteRequestFingerprint(
      updated,
      'HOURLY'
    )
  );
});

test('switching offers changes quote fingerprint', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-002'
    );

  assert.notEqual(
    createQuoteRequestFingerprint(
      original,
      'HOURLY'
    ),
    createQuoteRequestFingerprint(
      updated,
      'HOURLY'
    )
  );
});

test('removing offer changes quote fingerprint', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      null
    );

  assert.notEqual(
    createQuoteRequestFingerprint(
      original,
      'HOURLY'
    ),
    createQuoteRequestFingerprint(
      updated,
      'HOURLY'
    )
  );
});

test('same offer preserves quote fingerprint', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-001'
    );

  assert.equal(
    createQuoteRequestFingerprint(
      original,
      'HOURLY'
    ),
    createQuoteRequestFingerprint(
      updated,
      'HOURLY'
    )
  );
});

// Stale quote request protection

test('rejects previous quote request after selecting offer', () => {
  const original = createRequest();

  const snapshot =
    createQuoteRequestSnapshot(
      1,
      original,
      'HOURLY'
    );

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-001'
    );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      1,
      updated,
      'HOURLY'
    ),
    false
  );
});

test('rejects previous quote request after switching offer', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const snapshot =
    createQuoteRequestSnapshot(
      1,
      original,
      'HOURLY'
    );

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-002'
    );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      1,
      updated,
      'HOURLY'
    ),
    false
  );
});

test('rejects previous quote request after removing offer', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const snapshot =
    createQuoteRequestSnapshot(
      1,
      original,
      'HOURLY'
    );

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      null
    );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      1,
      updated,
      'HOURLY'
    ),
    false
  );
});

test('preserves current quote request for unchanged offer', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const snapshot =
    createQuoteRequestSnapshot(
      1,
      original,
      'HOURLY'
    );

  const updated =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-001'
    );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      1,
      updated,
      'HOURLY'
    ),
    true
  );
});

test('rejects stale request after offer A to B to A', () => {
  const original = {
    ...createRequest(),
    offerId: 'offer-001',
  };

  const snapshot =
    createQuoteRequestSnapshot(
      1,
      original,
      'HOURLY'
    );

  const switched =
    applyOfferSelectionToQuoteRequest(
      original,
      'offer-002'
    );

  const restored =
    applyOfferSelectionToQuoteRequest(
      switched,
      'offer-001'
    );

  assert.equal(
    createQuoteRequestFingerprint(
      original,
      'HOURLY'
    ),
    createQuoteRequestFingerprint(
      restored,
      'HOURLY'
    )
  );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      3,
      restored,
      'HOURLY'
    ),
    false
  );
});

test('accepts fresh request after offer selection changes', () => {
  const updated =
    applyOfferSelectionToQuoteRequest(
      createRequest(),
      'offer-002'
    );

  const snapshot =
    createQuoteRequestSnapshot(
      2,
      updated,
      'HOURLY'
    );

  assert.equal(
    isCurrentQuoteRequest(
      snapshot,
      2,
      updated,
      'HOURLY'
    ),
    true
  );
});