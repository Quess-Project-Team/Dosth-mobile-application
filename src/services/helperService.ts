import { Platform } from 'react-native';
import api from './api';
import type { ProfilePictureUploadResponse } from '../types/customer';
import type {
  CreateDisputeRequest,
  DisputeCategory,
  DisputeItem,
} from '../types/dispute';
import type { ReconfirmationResult, ServiceArea, ServiceAreaInput } from '../types/scheduled';
import type { ProfilePictureFile } from './customerProfileService';
import type {
  HelperAvailability,
  HelperAvailabilityPreferences,
  HelperAvailabilityWindow,
  HelperBookingRoute,
  HelperCategoriesResponse,
  HelperDashboard,
  HelperEarningsResponse,
  HelperJobOffer,
  HelperLocationRequest,
  HelperOfferDecision,
  HelperOvertimeResult,
  HelperProfile,
  HelperSelfReview,
  HelperWorkflowBooking,
  HelperWorkflowPage,
} from '../types/helper';

export const helperService = {
  // --------------------------------------------------------------------------
  // Always-Active Helper Mobile Endpoints (HelperMobileController, Earnings, Reviews)
  // --------------------------------------------------------------------------

  async getProfile(): Promise<HelperProfile> {
    const response = await api.get<HelperProfile>('/helpers/me/profile');
    return response.data;
  },

  async updateProfile(payload: { nickname: string }): Promise<HelperProfile> {
    const response = await api.patch<HelperProfile>('/helpers/me/profile', {
      nickname: payload.nickname,
    });
    return response.data;
  },

  async getCategories(): Promise<HelperCategoriesResponse> {
    const response = await api.get<HelperCategoriesResponse>('/helpers/me/categories');
    return response.data;
  },

  async updateCategories(categoryIds: number[]): Promise<HelperProfile> {
    const response = await api.put<HelperProfile>('/helpers/me/categories', {
      category_ids: categoryIds,
    });
    return response.data;
  },

  async getProfilePictureBlob(): Promise<Blob> {
    const response = await api.get<Blob>('/helpers/me/profile-picture', {
      responseType: 'blob',
    });
    return response.data;
  },

  async uploadProfilePicture(
    uploadFile: ProfilePictureFile
  ): Promise<ProfilePictureUploadResponse> {
    const formData = new FormData();

    if (Platform.OS === 'web') {
      const fileResponse = await fetch(uploadFile.uri);
      const blob = await fileResponse.blob();
      formData.append('file', blob, uploadFile.name);
    } else {
      formData.append('file', {
        uri: uploadFile.uri,
        name: uploadFile.name,
        type: uploadFile.mimeType,
      } as unknown as Blob);
    }

    const response = await api.put<ProfilePictureUploadResponse>(
      '/helpers/me/profile-picture',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  async deleteProfilePicture(): Promise<void> {
    await api.delete<void>('/helpers/me/profile-picture');
  },

  async getDashboard(): Promise<HelperDashboard> {
    const response = await api.get<HelperDashboard>('/helpers/me/dashboard');
    return response.data;
  },

  async setAvailability(online: boolean): Promise<HelperAvailability> {
    const response = await api.post<HelperAvailability>('/helpers/availability', {
      online,
    });
    return response.data;
  },

  async updateLocation(payload: HelperLocationRequest): Promise<HelperAvailability> {
    const response = await api.post<HelperAvailability>('/helpers/location', payload);
    return response.data;
  },

  async getEarnings(params?: {
    page?: number;
    size?: number;
    from?: string;
    to?: string;
    period?: string;
    zone?: string;
  }): Promise<HelperEarningsResponse> {
    const response = await api.get<HelperEarningsResponse>('/helpers/me/earnings', {
      params: {
        page: params?.page ?? 0,
        size: params?.size ?? 20,
        ...(params?.from ? { from: params.from } : {}),
        ...(params?.to ? { to: params.to } : {}),
        ...(params?.period ? { period: params.period } : {}),
        ...(params?.zone ? { zone: params.zone } : {}),
      },
    });
    return response.data;
  },

  async getReviews(page = 0, size = 20): Promise<HelperWorkflowPage<HelperSelfReview>> {
    const response = await api.get<HelperWorkflowPage<HelperSelfReview>>('/helpers/me/reviews', {
      params: { page, size },
    });
    return response.data;
  },

  // --------------------------------------------------------------------------
  // Conditional Helper Workflow Endpoints (HelperWorkflowController, helper.workflows.enabled=true)
  // --------------------------------------------------------------------------

  async getJobRequests(page = 0, size = 20): Promise<HelperWorkflowPage<HelperJobOffer>> {
    const response = await api.get<HelperWorkflowPage<HelperJobOffer>>(
      '/helpers/me/job-requests',
      { params: { page, size, actionableOnly: true } }
    );
    return response.data;
  },

  async acceptBooking(bookingId: number): Promise<HelperWorkflowBooking> {
    const response = await api.post<HelperWorkflowBooking>(`/bookings/${bookingId}/accept`);
    return response.data;
  },

  async rejectBooking(bookingId: number): Promise<HelperOfferDecision> {
    const response = await api.post<HelperOfferDecision>(`/bookings/${bookingId}/reject`);
    return response.data;
  },

  async getBookingDetails(bookingId: number): Promise<HelperWorkflowBooking> {
    const response = await api.get<HelperWorkflowBooking>(`/bookings/${bookingId}`);
    return response.data;
  },

  async getRoute(bookingId: number): Promise<HelperBookingRoute> {
    const response = await api.get<HelperBookingRoute>(`/maps/bookings/${bookingId}/route`);
    return response.data;
  },

  async markEnRoute(bookingId: number): Promise<HelperWorkflowBooking> {
    const response = await api.post<HelperWorkflowBooking>(`/bookings/${bookingId}/en-route`);
    return response.data;
  },

  async markArrived(bookingId: number): Promise<HelperWorkflowBooking> {
    const response = await api.post<HelperWorkflowBooking>(`/bookings/${bookingId}/arrived`);
    return response.data;
  },

  async startJob(bookingId: number, code: string): Promise<HelperWorkflowBooking> {
    const response = await api.post<HelperWorkflowBooking>(`/bookings/${bookingId}/start`, {
      code,
    });
    return response.data;
  },

  async completeJob(bookingId: number): Promise<HelperWorkflowBooking> {
    const response = await api.post<HelperWorkflowBooking>(`/bookings/${bookingId}/complete`);
    return response.data;
  },

  async requestOvertime(bookingId: number, minutes: number): Promise<HelperOvertimeResult> {
    const response = await api.post<HelperOvertimeResult>(
      `/bookings/${bookingId}/overtime-requests`,
      { minutes }
    );
    return response.data;
  },

  async cancelBooking(bookingId: number, reason: string): Promise<HelperWorkflowBooking> {
    const response = await api.post<HelperWorkflowBooking>(`/bookings/${bookingId}/cancel`, {
      reason,
    });
    return response.data;
  },

  async rateCustomer(bookingId: number, score: number, comment?: string): Promise<void> {
    await api.post(`/bookings/${bookingId}/rating`, {
      score,
      ...(comment ? { comment } : {}),
    });
  },

  async raiseDispute(
    bookingId: number,
    description: string,
    category: DisputeCategory = 'GENERAL'
  ): Promise<void> {
    const payload: CreateDisputeRequest = { description, category };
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

  async getAvailabilityWindows(): Promise<HelperAvailabilityPreferences> {
    const response = await api.get<HelperAvailabilityPreferences>(
      '/helpers/me/availability-windows'
    );
    return {
      windows: response.data.windows ?? [],
      availability_configured: response.data.availability_configured === true,
    };
  },

  async saveAvailabilityWindows(
    windows: HelperAvailabilityWindow[]
  ): Promise<HelperAvailabilityPreferences> {
    const response = await api.put<HelperAvailabilityPreferences>(
      '/helpers/me/availability-windows',
      { windows }
    );
    return {
      windows: response.data.windows ?? [],
      availability_configured: response.data.availability_configured === true,
    };
  },

  async getBookings(page = 0, size = 20): Promise<HelperWorkflowPage<unknown>> {
    const response = await api.get<HelperWorkflowPage<unknown>>('/bookings', {
      params: { page, size },
    });
    return response.data;
  },

  async getUpcomingScheduled(
    page = 0,
    size = 20
  ): Promise<HelperWorkflowPage<HelperWorkflowBooking>> {
    const response = await api.get<HelperWorkflowPage<HelperWorkflowBooking>>(
      '/helpers/me/upcoming-scheduled-bookings',
      { params: { page, size } }
    );
    return response.data;
  },

  async reconfirm(
    bookingId: number,
    available: boolean,
    expectedGeneration: number
  ): Promise<ReconfirmationResult> {
    const response = await api.post<ReconfirmationResult>(
      `/bookings/${bookingId}/reconfirmation`,
      { available, expected_generation: expectedGeneration }
    );
    return response.data;
  },

  async getServiceAreas(): Promise<ServiceArea[]> {
    const response = await api.get<ServiceArea[]>('/helpers/me/service-areas');
    if (!Array.isArray(response.data)) {
      throw new Error('Invalid service area response.');
    }
    return response.data;
  },

  /** Replaces every area, so always send the full list. */
  async saveServiceAreas(areas: ServiceAreaInput[]): Promise<ServiceArea[]> {
    const response = await api.put<ServiceArea[]>('/helpers/me/service-areas', { areas });
    return response.data;
  },
};
