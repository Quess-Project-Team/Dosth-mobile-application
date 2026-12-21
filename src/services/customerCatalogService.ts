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
  HelperReview,
  LocationValidationRequest,
  LocationValidationResponse,
  PageResponse,
  PreviousHelper,
  PreviousHelperFilter,
  PublicHelper,
  ServiceCategory,
} from '../types/customer';

export const customerCatalogService = {
  async listCategories(): Promise<ServiceCategory[]> {
    const response = await api.get<ServiceCategory[]>('/categories');
    return response.data;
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
    taskId: number
  ): Promise<ServiceBookingConfig> {
    const response = await api.get<unknown>(
      `/categories/${categoryId}/tasks/${taskId}/form-config`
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
