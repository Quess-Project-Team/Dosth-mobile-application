import type {
  BookingOffersState,
} from '../types/dynamicPromotions';

import type {
  DynamicQuoteRequest,
} from '../types/dynamicPricing';

import {
  resolveSelectedBookingOffer,
} from './dynamicPromotionValidation.ts';

export type OfferSelectionError =
  | 'OFFERS_UNAVAILABLE'
  | 'OFFER_NOT_ELIGIBLE'
  | 'INVALID_CURRENT_TIME';

export type OfferSelectionResult =
  | {
      accepted: true;
      selectedOfferId: string | null;
      quoteInvalidated: boolean;
    }
  | {
      accepted: false;
      selectedOfferId: string | null;
      quoteInvalidated: boolean;
      code: OfferSelectionError;
      message: string;
    };

export interface OfferSelectionContext {
  selectedOfferId: string | null;
  offersState: BookingOffersState;
  now?: number;
}

export interface OfferSelectionReconciliation {
  selectedOfferId: string | null;
  quoteInvalidated: boolean;
  selectionRemoved: boolean;
}

export const reconcileBookingOfferSelection = (
  context: OfferSelectionContext
): OfferSelectionReconciliation => {
  const {
    selectedOfferId,
    offersState,
    now = Date.now(),
  } = context;

  const validOfferId =
    offersState.status === 'READY' &&
    Number.isFinite(now)
      ? resolveSelectedBookingOffer(
          selectedOfferId,
          offersState.items,
          now
        )
      : null;

  const selectionRemoved =
    selectedOfferId !== null &&
    validOfferId === null;

  return {
    selectedOfferId: validOfferId,
    quoteInvalidated: selectionRemoved,
    selectionRemoved,
  };
};

export const changeBookingOfferSelection = (
  context: OfferSelectionContext,
  requestedOfferId: string | null
): OfferSelectionResult => {
  const {
    selectedOfferId,
    offersState,
    now = Date.now(),
  } = context;

  const reconciled =
    reconcileBookingOfferSelection({
      ...context,
      now,
    });

  if (requestedOfferId === null) {
    return {
      accepted: true,
      selectedOfferId: null,
      quoteInvalidated:
        selectedOfferId !== null,
    };
  }

  if (!Number.isFinite(now)) {
    return {
      accepted: false,
      selectedOfferId:
        reconciled.selectedOfferId,
      quoteInvalidated:
        reconciled.quoteInvalidated,
      code: 'INVALID_CURRENT_TIME',
      message:
        'Offer availability could not be verified.',
    };
  }

  if (offersState.status !== 'READY') {
    return {
      accepted: false,
      selectedOfferId:
        reconciled.selectedOfferId,
      quoteInvalidated:
        reconciled.quoteInvalidated,
      code: 'OFFERS_UNAVAILABLE',
      message:
        'Available offers could not be verified.',
    };
  }

  const eligibleOfferId =
    resolveSelectedBookingOffer(
      requestedOfferId,
      offersState.items,
      now
    );

  if (eligibleOfferId === null) {
    return {
      accepted: false,
      selectedOfferId:
        reconciled.selectedOfferId,
      quoteInvalidated:
        reconciled.quoteInvalidated,
      code: 'OFFER_NOT_ELIGIBLE',
      message:
        'This offer is no longer available for your booking.',
    };
  }

  return {
    accepted: true,
    selectedOfferId: eligibleOfferId,
    quoteInvalidated:
      selectedOfferId !== eligibleOfferId,
  };
};

export const applyOfferSelectionToQuoteRequest = (
  request: DynamicQuoteRequest,
  selectedOfferId: string | null
): DynamicQuoteRequest => {
  const updatedRequest = {
    ...request,
  };

  if (selectedOfferId === null) {
    delete updatedRequest.offerId;
  } else {
    updatedRequest.offerId =
      selectedOfferId;
  }

  return updatedRequest;
};

export const isSelectedBookingOfferValid = (
  context: OfferSelectionContext
): boolean => {
  if (context.selectedOfferId === null) {
    return true;
  }

  const reconciled =
    reconcileBookingOfferSelection(context);

  return (
    reconciled.selectedOfferId ===
    context.selectedOfferId
  );
};

export const resetOfferSelectionForBookingChange = (
  selectedOfferId: string | null
): {
  selectedOfferId: null;
  quoteInvalidated: true;
  refreshEligibility: true;
  selectionRemoved: boolean;
} => ({
  selectedOfferId: null,
  quoteInvalidated: true,
  refreshEligibility: true,
  selectionRemoved:
    selectedOfferId !== null,
});