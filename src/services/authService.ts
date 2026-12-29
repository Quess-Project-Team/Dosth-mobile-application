import api from './api';
import { isMockOtpAllowed, OTP_UNAVAILABLE_MESSAGE } from '../utils/otpSecurity';
import {
  mapBackendAuthResponseToAuthResponse,
  mapBackendUserToFrontendUser,
  type AuthResponse,
  type BackendUserAuthResponse,
  type BackendUserSummaryResponse,
  type CustomerRegisterRequest,
  type HelperRegisterRequest,
  type User,
  type UserLoginRequest,
  type UserRole,
} from '../types/auth';

const MOCK_OTP = '123456';

export const authService = {
  /**
   * Registers a new Customer account with the backend API.
   * Endpoint: POST /api/v1/auth/customer/register
   * Note: Successful registration returns HTTP 201 with UserSummaryResponse.
   * It does not return tokens; the user must log in after registering.
   */
  async registerCustomer(
    payload: CustomerRegisterRequest
  ): Promise<BackendUserSummaryResponse> {
    const response = await api.post<BackendUserSummaryResponse>(
      '/auth/customer/register',
      payload
    );
    return response.data;
  },

  /**
   * Registers a new Helper account with the backend API.
   * Endpoint: POST /api/v1/auth/helper/register
   * Note: Successful registration returns HTTP 201 with UserSummaryResponse (approvalStatus: 'PENDING_APPROVAL').
   * It does not return tokens; the user must log in after registering.
   */
  async registerHelper(
    payload: HelperRegisterRequest
  ): Promise<BackendUserSummaryResponse> {
    const response = await api.post<BackendUserSummaryResponse>(
      '/auth/helper/register',
      payload
    );
    return response.data;
  },

  /**
   * Authenticates a Customer or Helper with username and password.
   * Endpoints:
   * - CUSTOMER: POST /api/v1/auth/customer/login
   * - HELPER: POST /api/v1/auth/helper/login
   */
  async loginWithPassword(
    username: string,
    password: string,
    role: UserRole
  ): Promise<AuthResponse> {
    const normalizedUsername = username.trim().toLowerCase();
    const payload: UserLoginRequest = {
      username: normalizedUsername,
      password,
    };

    const endpoint =
      role === 'CUSTOMER'
        ? '/auth/customer/login'
        : '/auth/helper/login';

    const response = await api.post<BackendUserAuthResponse>(
      endpoint,
      payload
    );

    return mapBackendAuthResponseToAuthResponse(response.data);
  },

  /**
   * Retrieves the current authenticated user's profile from the backend.
   * Endpoint: GET /api/v1/auth/me
   * Requires Authorization: Bearer <accessToken> (handled by Axios interceptor).
   */
  async getCurrentUser(): Promise<User> {
    const response = await api.get<BackendUserSummaryResponse>('/auth/me');
    return mapBackendUserToFrontendUser(response.data);
  },

  /**
   * Logs out the current session by revoking the refresh token on the backend.
   * Endpoint: POST /api/v1/auth/logout
   * Request: { refreshToken: string }
   * Response: HTTP 204 No Content
   */
  async logout(refreshToken: string): Promise<void> {
    await api.post<void>('/auth/logout', { refreshToken });
  },

  async requestOtp(phoneNumber: string): Promise<void> {
    if (!__DEV__ || !isMockOtpAllowed()) {
      throw new Error(OTP_UNAVAILABLE_MESSAGE);
    }

    // Simulates an OTP request in explicit development mode only.
    await new Promise((resolve) => setTimeout(resolve, 500));

    console.log(`Mock OTP for ${phoneNumber}: ${MOCK_OTP}`);
  },

  async verifyOtp(
    phoneNumber: string,
    otp: string,
    role: UserRole,
  ): Promise<AuthResponse> {
    if (!__DEV__ || !isMockOtpAllowed()) {
      throw new Error(OTP_UNAVAILABLE_MESSAGE);
    }

    await new Promise((resolve) => setTimeout(resolve, 500));

    if (otp !== MOCK_OTP) {
      throw new Error('Invalid OTP. Use 123456 for testing.');
    }

    return {
      user: {
        id: 'mock-user-001',
        phoneNumber,
        role,
        name: 'Test User',
      },
      tokens: {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      },
    };
  },
};
