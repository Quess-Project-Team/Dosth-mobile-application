import type {
  DynamicBookingDraft,
  ServicePricingModel,
} from './dynamicBooking';

export type BookingMode =
  | 'INSTANT'
  | 'SCHEDULED';

export interface DynamicQuoteRequest {
  bookingDraft: DynamicBookingDraft;
  bookingMode: BookingMode;
  addressText: string;
  latitude: number;
  longitude: number;
  assignmentMode?: 'AUTOMATIC' | 'DIRECT';
  selectedHelperId?: number;
  scheduledAt?: string;
  offerId?: string;
}

export type PricingLineItemType =
  | 'SERVICE'
  | 'ADD_ON'
  | 'PLATFORM_FEE'
  | 'TAX'
  | 'DISCOUNT'
  | 'OTHER';

export interface PricingLineItem {
  id: string;
  type: PricingLineItemType;
  label: string;
  amountMinor: number;
  description?: string | null;
}

export interface DynamicPriceBreakdown {
  currency: string;
  subtotalMinor: number;
  feeMinor: number;
  taxMinor: number;
  discountMinor: number;
  totalMinor: number;
  lineItems: PricingLineItem[];
}

export interface AppliedBookingOffer {
  id: string;
  title: string;
  description?: string | null;
  discountMinor: number;
}
export interface HistoricalPricingSnapshot {
  quoteId: string;
  pricingModel: ServicePricingModel;
  bookingDraft: DynamicBookingDraft;
  configurationSnapshot: Record<string, unknown>;
  breakdown: DynamicPriceBreakdown;
  appliedOffer?: AppliedBookingOffer | null;
}
export interface DynamicBookingQuote {
  quoteId: string;
  schemaVersion: number;

  categoryId: number;
  taskId: number;
  assignmentMode: 'AUTOMATIC' | 'DIRECT';
  selectedHelperId: number | null;

  pricingModel: ServicePricingModel;
  bookingMode: BookingMode;

  createdAt: string;
  expiresAt: string;

  breakdown: DynamicPriceBreakdown;

  appliedOffer?: AppliedBookingOffer | null;
}

export type DynamicQuoteStatus =
  | 'IDLE'
  | 'LOADING'
  | 'READY'
  | 'EXPIRED'
  | 'UNAVAILABLE'
  | 'ERROR';

export type DynamicQuoteState =
  | {
    status: 'IDLE' | 'LOADING';
  }
  | {
    status: 'READY' | 'EXPIRED';
    quote: DynamicBookingQuote;
  }
  | {
    status: 'UNAVAILABLE' | 'ERROR';
    message: string;
  };

export interface DynamicBookingConfirmationRequest {
  quoteId: string;
  idempotencyKey: string;
}

export interface DynamicBookingConfirmationResponse {
  bookingId: number;
  status: string;
  quoteId: string;
  createdAt: string;
}