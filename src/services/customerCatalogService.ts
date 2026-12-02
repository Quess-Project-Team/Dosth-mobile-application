import api from './api';
import type {
  CategoryFormConfig,
  CategoryTask,
  HelperReview,
  LocationValidationRequest,
  LocationValidationResponse,
  PageResponse,
  PublicHelper,
  ServiceCategory,
} from '../types/customer';

export const customerCatalogService = {
  async listCategories(): Promise<ServiceCategory[]> {
    const response = await api.get<ServiceCategory[]>('/categories');
    return response.data;
  },

  async listCategoryTasks(categoryId: number): Promise<CategoryTask[]> {
    const response = await api.get<CategoryTask[]>(`/categories/${categoryId}/tasks`);
    return response.data;
  },

  async getCategoryFormConfig(categoryId: number): Promise<CategoryFormConfig> {
    const response = await api.get<CategoryFormConfig>(`/categories/${categoryId}/form-config`);
    return response.data;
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
};
