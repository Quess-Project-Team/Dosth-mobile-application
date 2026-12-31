import api from './api';
import { parseDynamicBookingConfig } from '../utils/dynamicBookingConfig';
import { getActivePromotionalBanners } from '../utils/dynamicPromotionValidation';
import type { ServiceBookingConfig } from '../types/dynamicBooking';
import type {
  PromotionalBanner,
  PromotionPlacement,
} from '../types/dynamicPromotions';
import type {
  CategoryFormConfig,
  CategoryTask,
  EligibleHelper,
  EligibleHelperDiscoveryParams,
  HelperReview,
  LocationValidationRequest,
  LocationValidationResponse,
  PageResponse,
  PreviousHelper,
  PreviousHelperFilter,
  PublicHelper,
  ServiceCategory,
} from '../types/customer';

// Menus change rarely: reuse them for 5 minutes. Failed requests are not kept.
const MENU_TTL_MS = 5 * 60 * 1000;
const menuCache = new Map<string, { at: number; data: Promise<unknown> }>();

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = menuCache.get(key);
  if (hit && Date.now() - hit.at < MENU_TTL_MS) return hit.data as Promise<T>;
  const data = load();
  menuCache.set(key, { at: Date.now(), data });
  data.catch(() => menuCache.delete(key));
  return data;
}

export const customerCatalogService = {
  async listCategories(): Promise<ServiceCategory[]> {
    return cached('categories', async () => (await api.get<ServiceCategory[]>('/categories')).data);
  },

  async listCategoryTasks(
    categoryId: number,
    helperId?: number
  ): Promise<CategoryTask[]> {
    const response = await api.get<CategoryTask[]>(
      `/categories/${categoryId}/tasks`,
      helperId !== undefined ? { params: { helperId } } : undefined
    );
    return response.data;
  },

  async getPreviousHelpers(
    filter: PreviousHelperFilter = 'RECENT',
    page = 0,
    size = 20
  ): Promise<PageResponse<PreviousHelper>> {
    const response = await api.get<PageResponse<PreviousHelper>>(
      '/customers/me/recent-helpers',
      {
        params: { filter, page, size },
      }
    );
    return response.data;
  },

  async getCategoryFormConfig(categoryId: number): Promise<CategoryFormConfig> {
    const response = await api.get<CategoryFormConfig>(`/categories/${categoryId}/form-config`);
    return response.data;
  },

  async getTaskFormConfig(
    categoryId: number,
    taskId: number,
    assignmentMode?: 'AUTOMATIC' | 'DIRECT'
  ): Promise<ServiceBookingConfig> {
    const response = await api.get<unknown>(
      `/categories/${categoryId}/tasks/${taskId}/form-config`,
      assignmentMode === 'DIRECT'
        ? { params: { assignmentMode: 'DIRECT' } }
        : undefined
    );
    const parsed = parseDynamicBookingConfig(response.data);
    if (!parsed) {
      throw new Error('Invalid service configuration response.');
    }
    return parsed;
  },

  async discoverHelpers(params?: {
    categoryId?: number;
    page?: number;
    size?: number;
  }): Promise<PageResponse<PublicHelper>> {
    const response = await api.get<PageResponse<PublicHelper>>('/helpers', {
      params: {
        ...(params?.categoryId !== undefined ? { categoryId: params.categoryId } : {}),
        page: params?.page ?? 0,
        size: params?.size ?? 20,
      },
    });
    return response.data;
  },

  async discoverEligibleHelpers(
    params: EligibleHelperDiscoveryParams,
    options?: { signal?: AbortSignal }
  ): Promise<PageResponse<EligibleHelper>> {
    const {
      categoryId,
      taskId,
      latitude,
      longitude,
      page = 0,
      size = 20,
      scheduledAt,
      durationHours,
    } = params;

    if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
      throw new Error('Valid categoryId is required.');
    }
    if (!Number.isSafeInteger(taskId) || taskId <= 0) {
      throw new Error('Valid taskId is required.');
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw new Error('Valid latitude between -90 and 90 is required.');
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new Error('Valid longitude between -180 and 180 is required.');
    }
    if (!Number.isSafeInteger(page) || page < 0) {
      throw new Error('Valid non-negative page is required.');
    }
    if (!Number.isSafeInteger(size) || size < 1 || size > 100) {
      throw new Error('Valid size between 1 and 100 is required.');
    }

    const response = await api.get<PageResponse<EligibleHelper>>(
      '/customers/me/eligible-helpers',
      {
        params: {
          categoryId,
          taskId,
          latitude,
          longitude,
          page,
          size,
          ...(scheduledAt
            ? {
                bookingMode: 'SCHEDULED',
                scheduledAt,
                ...(durationHours ? { durationHours } : {}),
              }
            : {}),
        },
        signal: options?.signal,
      }
    );
    return response.data;
  },

  async getHelperProfile(helperId: number): Promise<PublicHelper> {
    const response = await api.get<PublicHelper>(`/helpers/${helperId}`);
    return response.data;
  },

  async getHelperReviews(helperId: number): Promise<HelperReview[]> {
    const response = await api.get<HelperReview[]>(`/helpers/${helperId}/reviews`);
    return response.data;
  },

  async validateLocation(
    payload: LocationValidationRequest
  ): Promise<LocationValidationResponse> {
    const response = await api.post<LocationValidationResponse>('/locations/validate', payload);
    return response.data;
  },

  async listPromotionalBanners(
    placement: PromotionPlacement
  ): Promise<PromotionalBanner[]> {
    const response = await api.get<unknown>('/promotions/banners', {
      params: { placement },
    });
    if (!Array.isArray(response.data)) {
      throw new Error('Invalid promotional banners response.');
    }
    return getActivePromotionalBanners(response.data, placement);
  },
};
