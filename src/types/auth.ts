export type UserRole = 'CUSTOMER' | 'HELPER';

export type HelperApprovalStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

/**
 * Frontend user representation used across React Native components, screens, and authContext.
 * Preserves legacy fields (`id`, `phoneNumber`) while adding backend DTO fields (`userId`, `phone`, `email`, etc.).
 */
export interface User {
  /** Legacy frontend identifier (string format of userId) */
  id: string;
  /** Legacy frontend mobile number string */
  phoneNumber: string;
  /** User role */
  role: UserRole;
  /** Display name of the customer or helper */
  name?: string;

  /** Authoritative numeric user ID from backend database */
  userId?: number;
  /** Unique normalized username */
  username?: string;
  /** E.164 normalized phone number (+91...) */
  phone?: string;
  /** Customer email address (null/omitted for helpers) */
  email?: string;
  /** Helper approval status (only present for HELPER role) */
  approvalStatus?: HelperApprovalStatus | string;
  /** User account status */
  status?: UserStatus | string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
  expiresIn?: number;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ============================================================================
// Backend Authentication Request DTOs
// ============================================================================

/**
 * Request payload for Customer registration.
 * Endpoint: POST /api/v1/auth/customer/register
 */
export interface CustomerRegisterRequest {
  /** 4-30 characters, begins with letter, letters/digits/underscore/dot */
  username: string;
  /** Full name (max 150 characters) */
  name: string;
  /** 10-digit Indian number or E.164 string */
  phone: string;
  /** Valid email address (max 254 characters) */
  email: string;
  /** 8-72 characters, uppercase, lowercase, number, special char, no spaces */
  password: string;
}

/**
 * Request payload for Helper registration.
 * Endpoint: POST /api/v1/auth/helper/register
 */
export interface HelperRegisterRequest {
  /** 4-30 characters, begins with letter, letters/digits/underscore/dot */
  username: string;
  /** Full name (max 150 characters) */
  name: string;
  /** 10-digit Indian number or E.164 string */
  phone: string;
  /** 8-72 characters, uppercase, lowercase, number, special char, no spaces */
  password: string;
}

/**
 * Request payload for Customer or Helper password login.
 * Endpoints:
 * - POST /api/v1/auth/customer/login
 * - POST /api/v1/auth/helper/login
 */
export interface UserLoginRequest {
  /** Normalized username */
  username: string;
  /** User password */
  password: string;
}

/**
 * Request payload for rotating a single-use refresh token.
 * Endpoint: POST /api/v1/auth/refresh
 */
export interface RefreshTokenRequest {
  /** Cryptographically random 256-bit URL-safe token string */
  refreshToken: string;
}

/**
 * Request payload for logging out and revoking an active refresh token.
 * Endpoint: POST /api/v1/auth/logout
 */
export interface LogoutRequest {
  /** Refresh token to revoke */
  refreshToken: string;
}

// ============================================================================
// Backend Authentication Response DTOs
// ============================================================================

/**
 * User summary returned by registration, me (/api/v1/auth/me), and nested in login responses.
 * Backend Class: com.dosth.backend.dto.UserSummaryResponse
 */
export interface BackendUserSummaryResponse {
  userId: number;
  username: string;
  role: UserRole;
  name: string;
  phone: string;
  email?: string | null;
  approvalStatus?: HelperApprovalStatus | string | null;
}

/**
 * Full authentication response returned by login and refresh endpoints.
 * Backend Class: com.dosth.backend.dto.UserAuthResponse
 * Endpoints:
 * - POST /api/v1/auth/customer/login
 * - POST /api/v1/auth/helper/login
 * - POST /api/v1/auth/refresh
 */
export interface BackendUserAuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: BackendUserSummaryResponse;
}

// ============================================================================
// Backend Error DTOs
// ============================================================================

export interface BackendApiFieldError {
  field: string;
  message: string;
}

/**
 * Standard error response envelope from Spring Boot GlobalExceptionHandler.
 */
export interface BackendApiError {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  path: string;
  fieldErrors?: BackendApiFieldError[];
}

// ============================================================================
// Conversion & Mapping Utilities
// ============================================================================

/**
 * Converts a backend UserSummaryResponse into the frontend User model.
 * Preserves compatibility with existing components accessing `user.id` or `user.phoneNumber`.
 */
export function mapBackendUserToFrontendUser(backendUser: BackendUserSummaryResponse): User {
  return {
    // Legacy fields for backward compatibility
    id: String(backendUser.userId),
    phoneNumber: backendUser.phone,
    role: backendUser.role,
    name: backendUser.name,

    // Authoritative backend fields
    userId: backendUser.userId,
    username: backendUser.username,
    phone: backendUser.phone,
    email: backendUser.email ?? undefined,
    approvalStatus: backendUser.approvalStatus ?? undefined,
  };
}

/**
 * Converts a backend UserAuthResponse into the frontend AuthResponse model.
 */
export function mapBackendAuthResponseToAuthResponse(response: BackendUserAuthResponse): AuthResponse {
  return {
    tokens: {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      tokenType: response.tokenType,
      expiresIn: response.expiresIn,
    },
    user: mapBackendUserToFrontendUser(response.user),
  };
}
