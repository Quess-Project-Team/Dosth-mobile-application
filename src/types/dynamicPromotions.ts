export type PromotionActionType =
  | 'NONE'
  | 'CATEGORY'
  | 'SERVICE'
  | 'OFFER';

export type PromotionPlacement =
  | 'CUSTOMER_HOME'
  | 'SERVICE_DETAILS'
  | 'BOOKING';

export type PromotionAction =
  | {
      type: 'NONE';
    }
  | {
      type: 'CATEGORY';
      categoryId: number;
    }
  | {
      type: 'SERVICE';
      categoryId: number;
      taskId: number;
    }
  | {
      type: 'OFFER';
      offerId: string;
    };

export interface PromotionalBanner {
  id: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  accessibilityLabel?: string | null;
  placement: PromotionPlacement;
  active: boolean;
  displayOrder?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  action: PromotionAction;
}

export type OfferDiscountType =
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT';

export type OfferEligibilityStatus =
  | 'ELIGIBLE'
  | 'INELIGIBLE'
  | 'UNKNOWN';

export type OfferDiscount =
  | {
      type: 'PERCENTAGE';
      percentage: number;
      maximumDiscountMinor?: number | null;
    }
  | {
      type: 'FIXED_AMOUNT';
      amountMinor: number;
      currency: string;
    };

export interface BookingOffer {
  id: string;
  title: string;
  description?: string | null;
  terms?: string[] | null;
  imageUrl?: string | null;
  active: boolean;
  displayOrder?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  discount: OfferDiscount;
}

export interface BookingOfferEligibility {
  offer: BookingOffer;
  status: OfferEligibilityStatus;
  reason?: string | null;
}

export interface BookingOfferContext {
  categoryId: number;
  taskId: number;
  bookingMode: 'INSTANT' | 'SCHEDULED';
  scheduledAt?: string;
}

export type PromotionCollectionState<T> =
  | {
      status: 'IDLE';
    }
  | {
      status: 'LOADING';
    }
  | {
      status: 'READY';
      items: T[];
    }
  | {
      status: 'ERROR';
      message: string;
    };

export type PromotionalBannerState =
  PromotionCollectionState<PromotionalBanner>;

export type BookingOffersState =
  PromotionCollectionState<BookingOfferEligibility>;

export interface BookingOfferSelection {
  offerId: string | null;
}