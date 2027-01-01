import api from './api';
import { parseDynamicBookingQuote } from '../utils/dynamicQuoteValidation';
import { getAvailableBookingOffers } from '../utils/dynamicPromotionValidation';
import type { BookingOfferEligibility } from '../types/dynamicPromotions';
import type { DisputeCategory, DisputeItem } from '../types/dispute';
import type {
  DynamicBookingConfirmationRequest,
  DynamicBookingConfirmationResponse,
  DynamicBookingQuote,
  DynamicQuoteRequest,
} from '../types/dynamicPricing';
import {
  normalizeCustomerBookingDetail,
  normalizeCustomerBookingPage,
} from '../utils/bookingNormalizer';
import type {
  BookingCancellationRequest,
  BookingEstimateRequest,
  BookingEstimateResponse,
  BookingTracking,
  CustomerBookingCreateRequest,
  CustomerBookingDetail,
  CustomerDisputeRequest,
  CustomerJobSession,
  CustomerJobStartOtp,
  CustomerOvertimeResponse,
  CustomerRatingRequest,
  PageResponse,
  RebookEligibilityResponse,
} from '../types/customer';

import type { ScheduledFulfilment } from '../types/scheduled';

export { normalizeCustomerBookingDetail, normalizeCustomerBookingPage };

export interface OfferEligibilityRequest {
  categoryId: number;
  taskId: number;
  bookingMode: 'INSTANT' | 'SCHEDULED';
  scheduledAt?: string;
  quoteId?: string;
}

export const customerBookingService = {
  async estimatePrice(payload: BookingEstimateRequest): Promise<BookingEstimateResponse> {
    const response = await api.post<BookingEstimateResponse>('/bookings/estimate', payload);
    return response.data;
  },

  async createBooking(
    payload: CustomerBookingCreateRequest
  ): Promise<CustomerBookingDetail> {
    const response = await api.post<unknown>('/bookings', payload);
    return normalizeCustomerBookingDetail(response.data);
  },

  async listBookings(params?: {
    state?: 'ACTIVE' | 'HISTORY';
    page?: number;
    size?: number;
  }): Promise<PageResponse<CustomerBookingDetail>> {
    const response = await api.get<unknown>('/bookings', {
      params: {
        ...(params?.state ? { state: params.state } : {}),
        page: params?.page ?? 0,
        size: params?.size ?? 20,
      },
    });
    return normalizeCustomerBookingPage(response.data);
  },

  async getBookingDetails(bookingId: number): Promise<CustomerBookingDetail> {
    const response = await api.get<unknown>(`/bookings/${bookingId}`);
    return normalizeCustomerBookingDetail(response.data);
  },

  async cancelBooking(
    bookingId: number,
    reason: string
  ): Promise<CustomerBookingDetail> {
    const payload: BookingCancellationRequest = { reason };
    const response = await api.post<unknown>(`/bookings/${bookingId}/cancel`, payload);
    return normalizeCustomerBookingDetail(response.data);
  },

  async getScheduledFulfilment(bookingId: number): Promise<ScheduledFulfilment> {
    const response = await api.get<ScheduledFulfilment>(
      `/bookings/${bookingId}/scheduled-fulfilment`
    );
    return response.data;
  },

  async getTracking(bookingId: number): Promise<BookingTracking> {
    const response = await api.get<BookingTracking>(`/bookings/${bookingId}/tracking`);
    return response.data;
  },

  async getSession(bookingId: number): Promise<CustomerJobSession> {
    const response = await api.get<CustomerJobSession>(`/bookings/${bookingId}/session`);
    return response.data;
  },

  async getStartCode(bookingId: number): Promise<CustomerJobStartOtp> {
    const response = await api.get<CustomerJobStartOtp>(`/bookings/${bookingId}/start-code`);
    return response.data;
  },

  async getPendingOvertime(bookingId: number): Promise<CustomerOvertimeResponse> {
    const response = await api.get<CustomerOvertimeResponse>(
      `/bookings/${bookingId}/overtime-request`
    );
    return response.data;
  },

  async approveOvertime(bookingId: number): Promise<void> {
    await api.post<void>(`/bookings/${bookingId}/overtime/approve`);
  },

  async declineOvertime(bookingId: number): Promise<void> {
    await api.post<void>(`/bookings/${bookingId}/overtime/decline`);
  },

  async createRating(
    bookingId: number,
    payload: CustomerRatingRequest
  ): Promise<void> {
    await api.post<void>(`/bookings/${bookingId}/rating`, payload);
  },

  async createBookingQuote(
    payload: DynamicQuoteRequest
  ): Promise<DynamicBookingQuote> {
    const response = await api.post<unknown>('/bookings/quote', payload);
    const parsed = parseDynamicBookingQuote(response.data);
    if (!parsed) {
      throw new Error('Invalid booking quote response.');
    }
    return parsed;
  },

  async getBookingQuote(
    quoteId: string
  ): Promise<DynamicBookingQuote> {
    const response = await api.get<unknown>(`/bookings/quotes/${quoteId}`);
    const parsed = parseDynamicBookingQuote(response.data);
    if (!parsed) {
      throw new Error('Invalid booking quote response.');
    }
    return parsed;
  },

  async confirmDynamicBooking(
    payload: DynamicBookingConfirmationRequest
  ): Promise<DynamicBookingConfirmationResponse> {
    const response = await api.post<DynamicBookingConfirmationResponse>(
      '/bookings/confirm',
      payload
    );
    const data = response.data;
    if (
      !data ||
      typeof data.bookingId !== 'number' ||
      !Number.isSafeInteger(data.bookingId) ||
      data.bookingId <= 0 ||
      typeof data.status !== 'string' ||
      !data.status.trim() ||
      typeof data.quoteId !== 'string' ||
      data.quoteId !== payload.quoteId
    ) {
      throw new Error('Invalid booking confirmation response.');
    }
    return data;
  },

  async evaluateOfferEligibility(payload: OfferEligibilityRequest): Promise<BookingOfferEligibility[]> {
    const response = await api.post<unknown>(
      '/promotions/offers/eligibility',
      payload
    );
    if (!Array.isArray(response.data)) {
      throw new Error('Invalid offer eligibility response.');
    }
    return getAvailableBookingOffers(response.data);
  },

  async createDispute(
    bookingId: number,
    description: string,
    category: DisputeCategory = 'GENERAL'
  ): Promise<void> {
    const payload: CustomerDisputeRequest = { description, category };
    await api.post<void>(`/bookings/${bookingId}/disputes`, payload);
  },

  async getDisputes(bookingId: number): Promise<DisputeItem[]> {
    const response = await api.get<DisputeItem[]>(
      `/bookings/${bookingId}/disputes`
    );
    if (!Array.isArray(response.data)) {
      throw new Error('Invalid dispute list response.');
    }
    return response.data;
  },

  async getHelperRebookEligibility(
    helperId: number,
    latitude: number,
    longitude: number
  ): Promise<RebookEligibilityResponse> {
    if (!Number.isSafeInteger(helperId) || helperId <= 0) {
      throw new Error('Invalid helper ID.');
    }
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new Error('Valid latitude and longitude coordinates are required.');
    }

    const response = await api.get<RebookEligibilityResponse>(
      `/customers/me/helpers/${helperId}/rebook-eligibility`,
      {
        params: { latitude, longitude },
      }
    );

    if (!response.data || typeof response.data.eligible !== 'boolean') {
      throw new Error('Invalid rebook eligibility response.');
    }

    return response.data;
  },
};
