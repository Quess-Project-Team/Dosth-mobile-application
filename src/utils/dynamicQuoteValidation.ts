import type {
  DynamicBookingQuote,
  DynamicPriceBreakdown,
  DynamicQuoteRequest,
  PricingLineItem,
} from '../types/dynamicPricing';

import type {
  ServicePricingModel,
} from '../types/dynamicBooking';

export const SUPPORTED_QUOTE_SCHEMA_VERSION = 1;

const pricingModels = [
  'HOURLY',
  'FIXED',
  'QUANTITY',
  'PACKAGE',
];

const lineItemTypes = [
  'SERVICE',
  'ADD_ON',
  'PLATFORM_FEE',
  'TAX',
  'DISCOUNT',
  'OTHER',
];

const isRecord = (
  value: unknown
): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value);

const isNonEmptyString = (
  value: unknown
): value is string =>
  typeof value === 'string' &&
  value.trim().length > 0;

const isIdentifier = (
  value: unknown
): value is string =>
  isNonEmptyString(value) &&
  value === value.trim() &&
  !['__proto__', 'constructor', 'prototype']
    .includes(value);

const isPositiveInteger = (
  value: unknown
): value is number =>
  typeof value === 'number' &&
  Number.isSafeInteger(value) &&
  value > 0;

const isMoneyAmount = (
  value: unknown
): value is number =>
  typeof value === 'number' &&
  Number.isSafeInteger(value) &&
  value >= 0;

const isOptionalString = (
  value: unknown
): boolean =>
  value === undefined ||
  value === null ||
  typeof value === 'string';

const parseTimestamp = (
  value: unknown
): number | null => {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/
      .test(value)
  ) {
    return null;
  }

  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp)
    ? timestamp
    : null;
};

const isPricingLineItem = (
  value: unknown
): value is PricingLineItem => {
  if (!isRecord(value)) return false;

  return (
    isIdentifier(value.id) &&
    typeof value.type === 'string' &&
    lineItemTypes.includes(value.type) &&
    isNonEmptyString(value.label) &&
    isMoneyAmount(value.amountMinor) &&
    isOptionalString(value.description)
  );
};

export const isDynamicPriceBreakdown = (
  value: unknown
): value is DynamicPriceBreakdown => {
  if (!isRecord(value)) return false;

  const {
    currency,
    subtotalMinor,
    feeMinor,
    taxMinor,
    discountMinor,
    totalMinor,
    lineItems,
  } = value;

  if (
    typeof currency !== 'string' ||
    !/^[A-Z]{3}$/.test(currency) ||
    !isMoneyAmount(subtotalMinor) ||
    !isMoneyAmount(feeMinor) ||
    !isMoneyAmount(taxMinor) ||
    !isMoneyAmount(discountMinor) ||
    !isMoneyAmount(totalMinor) ||
    !Array.isArray(lineItems) ||
    lineItems.length === 0
  ) {
    return false;
  }

  const grossTotal =
    subtotalMinor + feeMinor + taxMinor;

  if (
    !Number.isSafeInteger(grossTotal) ||
    discountMinor > grossTotal ||
    grossTotal - discountMinor !== totalMinor
  ) {
    return false;
  }

  const seenIds = new Set<string>();

  let serviceTotal = 0;
  let feeTotal = 0;
  let taxTotal = 0;
  let discountTotal = 0;

  for (const item of lineItems) {
    if (
      !isPricingLineItem(item) ||
      seenIds.has(item.id)
    ) {
      return false;
    }

    seenIds.add(item.id);

    switch (item.type) {
      case 'SERVICE':
      case 'ADD_ON':
      case 'OTHER':
        serviceTotal += item.amountMinor;
        break;

      case 'PLATFORM_FEE':
        feeTotal += item.amountMinor;
        break;

      case 'TAX':
        taxTotal += item.amountMinor;
        break;

      case 'DISCOUNT':
        discountTotal += item.amountMinor;
        break;
    }

    if (
      !Number.isSafeInteger(serviceTotal) ||
      !Number.isSafeInteger(feeTotal) ||
      !Number.isSafeInteger(taxTotal) ||
      !Number.isSafeInteger(discountTotal)
    ) {
      return false;
    }
  }

  return (
    serviceTotal === subtotalMinor &&
    feeTotal === feeMinor &&
    taxTotal === taxMinor &&
    discountTotal === discountMinor
  );
};

export const isDynamicBookingQuote = (
  value: unknown
): value is DynamicBookingQuote => {
  if (!isRecord(value)) return false;

  if (
    !isIdentifier(value.quoteId) ||
    value.schemaVersion !==
      SUPPORTED_QUOTE_SCHEMA_VERSION ||
    !isPositiveInteger(value.categoryId) ||
    !isPositiveInteger(value.taskId) ||
    typeof value.pricingModel !== 'string' ||
    !pricingModels.includes(value.pricingModel) ||
    (
      value.bookingMode !== 'INSTANT' &&
      value.bookingMode !== 'SCHEDULED'
    ) ||
    !isDynamicPriceBreakdown(value.breakdown)
  ) {
    return false;
  }

  const createdAt = parseTimestamp(value.createdAt);
  const expiresAt = parseTimestamp(value.expiresAt);

  if (
    createdAt === null ||
    expiresAt === null ||
    expiresAt <= createdAt
  ) {
    return false;
  }

  const offer = value.appliedOffer;

  if (offer !== undefined && offer !== null) {
    if (
      !isRecord(offer) ||
      !isIdentifier(offer.id) ||
      !isNonEmptyString(offer.title) ||
      !isOptionalString(offer.description) ||
      !isMoneyAmount(offer.discountMinor) ||
      offer.discountMinor === 0 ||
      offer.discountMinor >
        value.breakdown.discountMinor
    ) {
      return false;
    }
  }

  return true;
};

export const parseDynamicBookingQuote = (
  value: unknown
): DynamicBookingQuote | null =>
  isDynamicBookingQuote(value)
    ? value
    : null;

export const isQuoteExpired = (
  quote: DynamicBookingQuote,
  now: number = Date.now()
): boolean => {
  const expiresAt = parseTimestamp(
    quote.expiresAt
  );

  return (
    expiresAt === null ||
    !Number.isFinite(now) ||
    now >= expiresAt
  );
};

export const getQuoteRemainingMilliseconds = (
  quote: DynamicBookingQuote,
  now: number = Date.now()
): number => {
  const expiresAt = parseTimestamp(
    quote.expiresAt
  );

  if (
    expiresAt === null ||
    !Number.isFinite(now)
  ) {
    return 0;
  }

  return Math.max(0, expiresAt - now);
};

export const doesQuoteMatchRequest = (
  quote: DynamicBookingQuote,
  request: DynamicQuoteRequest,
  pricingModel: ServicePricingModel
): boolean => {
  if (!isDynamicBookingQuote(quote)) {
    return false;
  }

  if (
    quote.categoryId !==
      request.bookingDraft.categoryId ||
    quote.taskId !==
      request.bookingDraft.taskId ||
    quote.bookingMode !== request.bookingMode ||
    quote.pricingModel !== pricingModel
  ) {
    return false;
  }

  if (
    request.offerId !== undefined &&
    quote.appliedOffer?.id !== request.offerId
  ) {
    return false;
  }

  return true;
};

export const isQuoteUsable = (
  quote: unknown,
  request: DynamicQuoteRequest,
  pricingModel: ServicePricingModel,
  now: number = Date.now()
): quote is DynamicBookingQuote =>
  isDynamicBookingQuote(quote) &&
  !isQuoteExpired(quote, now) &&
  doesQuoteMatchRequest(
    quote,
    request,
    pricingModel
  );