import type {
  BookingFieldValue,
  ServicePricingModel,
} from '../types/dynamicBooking';

import type {
  DynamicBookingQuote,
  DynamicQuoteRequest,
} from '../types/dynamicPricing';

import {
  isQuoteUsable,
} from './dynamicQuoteValidation.ts';

export interface DynamicQuoteRequestSnapshot {
  requestId: number;
  fingerprint: string;
}

export interface DynamicQuoteSnapshot {
  request: DynamicQuoteRequestSnapshot;
  quote: DynamicBookingQuote;
}

const normalizeFieldValue = (
  value: BookingFieldValue
): BookingFieldValue => {
  if (Array.isArray(value)) {
    return [...value];
  }

  return value;
};

export const createQuoteRequestFingerprint = (
  request: DynamicQuoteRequest,
  pricingModel: ServicePricingModel
): string => {
  const draft = request.bookingDraft;

  const fieldValues = Object.keys(
    draft.fieldValues
  )
    .sort()
    .map(fieldId => [
      fieldId,
      normalizeFieldValue(
        draft.fieldValues[fieldId]
      ),
    ]);

  return JSON.stringify({
    pricingModel,

    bookingDraft: {
      categoryId: draft.categoryId,
      taskId: draft.taskId,
      schemaVersion: draft.schemaVersion,

      durationHours:
        draft.durationHours ?? null,

      quantity:
        draft.quantity ?? null,

      packageId:
        draft.packageId ?? null,

      fieldValues,
    },

    bookingMode: request.bookingMode,
    addressText: request.addressText,
    latitude: request.latitude,
    longitude: request.longitude,

    scheduledAt:
      request.scheduledAt ?? null,

    offerId:
      request.offerId ?? null,

    assignmentMode:
      request.assignmentMode ?? 'AUTOMATIC',

    selectedHelperId:
      request.selectedHelperId ?? null,
  });
};

export const createQuoteRequestSnapshot = (
  requestId: number,
  request: DynamicQuoteRequest,
  pricingModel: ServicePricingModel
): DynamicQuoteRequestSnapshot => {
  if (
    !Number.isSafeInteger(requestId) ||
    requestId <= 0
  ) {
    throw new Error(
      'Invalid quote request identifier.'
    );
  }

  return {
    requestId,
    fingerprint: createQuoteRequestFingerprint(
      request,
      pricingModel
    ),
  };
};

export const isCurrentQuoteRequest = (
  snapshot: DynamicQuoteRequestSnapshot,
  latestRequestId: number,
  currentRequest: DynamicQuoteRequest,
  pricingModel: ServicePricingModel
): boolean => {
  if (
    !Number.isSafeInteger(latestRequestId) ||
    latestRequestId <= 0 ||
    snapshot.requestId !== latestRequestId
  ) {
    return false;
  }

  return (
    snapshot.fingerprint ===
    createQuoteRequestFingerprint(
      currentRequest,
      pricingModel
    )
  );
};

export const acceptDynamicQuoteResponse = (
  response: unknown,
  snapshot: DynamicQuoteRequestSnapshot,
  latestRequestId: number,
  currentRequest: DynamicQuoteRequest,
  pricingModel: ServicePricingModel,
  now: number = Date.now()
): DynamicQuoteSnapshot | null => {
  if (
    !isCurrentQuoteRequest(
      snapshot,
      latestRequestId,
      currentRequest,
      pricingModel
    )
  ) {
    return null;
  }

  if (
    !isQuoteUsable(
      response,
      currentRequest,
      pricingModel,
      now
    )
  ) {
    return null;
  }

  return {
    request: { ...snapshot },
    quote: response,
  };
};

export const isQuoteSnapshotUsable = (
  snapshot: DynamicQuoteSnapshot | null,
  latestRequestId: number,
  currentRequest: DynamicQuoteRequest,
  pricingModel: ServicePricingModel,
  now: number = Date.now()
): boolean => {
  if (!snapshot) return false;

  return (
    isCurrentQuoteRequest(
      snapshot.request,
      latestRequestId,
      currentRequest,
      pricingModel
    ) &&
    isQuoteUsable(
      snapshot.quote,
      currentRequest,
      pricingModel,
      now
    )
  );
};