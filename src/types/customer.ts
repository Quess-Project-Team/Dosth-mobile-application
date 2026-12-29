import type { HistoricalPricingSnapshot } from './dynamicPricing';
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// ============================================================================
// Customer Profile & Saved Addresses
// ============================================================================

export interface CustomerProfile {
  id: number;
  fullName: string | null;
  phone: string;
  email: string | null;
  createdAt: string;
  hasProfilePicture?: boolean;
  profilePictureVersion?: number | null;
}
export interface ProfilePictureUploadResponse {
  hasProfilePicture: boolean;
  profilePictureVersion: number;
  profilePictureUrl: string;
  mediaType: string;
  sizeBytes: number;
  updatedAt: string;
}

export interface CustomerProfileUpdateRequest {
  fullName: string;
}

export interface CustomerAddress {
  id: number;
  customerId: number;
  label: string;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
  bookingInstructions?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerAddressRequest {
  label: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
  bookingInstructions?: string;
}

// ============================================================================
// Catalog & Categories
// ============================================================================

export interface ServiceCategory {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  startingHourlyRate: number;
  minimumHours: number;
  imageUrl?: string | null;
  displayOrder?: number | null;
}

export interface CategoryTask {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  active: boolean;
  imageUrl?: string | null;
  displayOrder?: number | null;
  inclusions?: string[] | null;
  exclusions?: string[] | null;
}

export interface CategoryFormConfig {
  categoryId: number;
  categoryName: string;
  hourlyRate: number;
  minimumHours: number;
  commissionPercent: number;
  supportsInstant: boolean;
  supportsScheduled: boolean;
}

// ============================================================================
// Location Validation
// ============================================================================

export interface LocationValidationRequest {
  latitude: number;
  longitude: number;
  addressText?: string;
  postalCode?: string;
}

export interface LocationValidationResponse {
  serviceable: boolean;
  zone: string;
  message: string;
  latitude: number;
  longitude: number;
}

// ============================================================================
// Notifications & Device Registration
// ============================================================================

export interface CustomerNotification {
  id: number;
  bookingId: number | null;
  eventType: string;
  channel: string;
  status: string;
  createdAt: string;
}

export interface DeviceRegistrationRequest {
  platform: 'ANDROID' | 'IOS';
  token: string;
  active: boolean;
}

// ============================================================================
// Public Helper Discovery & Reviews
// ============================================================================

export type PreviousHelperFilter = 'RECENT' | 'TOP_RATED' | 'AVAILABLE_NOW';

export interface PreviousHelperEligibleTask {
  taskId: number;
  taskName: string;
  configurationId: number;
  schemaVersion: number;
}

export interface PreviousHelperEligibleCategory {
  categoryId: number;
  categoryName: string;
  tasks: PreviousHelperEligibleTask[];
}

export interface PreviousHelperLastCompletedService {
  categoryId: number;
  categoryName: string;
  taskIds: number[];
  taskNames: string[];
}

export interface PreviousHelper {
  id: number;
  fullName: string;
  profilePictureUrl: string | null;
  profilePictureVersion: string | null;
  ratingAverage: number | null;
  ratingCount: number;
  online: boolean;
  gpsFresh: boolean;
  bookingEligible: boolean;
  eligibilityReasons: string[];
  eligibleCategories: PreviousHelperEligibleCategory[];
  lastBookingAt: string;
  lastCompletedService: PreviousHelperLastCompletedService;
  completedBookingCount: number;
}

export type RebookEligibilityReasonCode =
  | 'OFFLINE'
  | 'LOCATION_STALE'
  | 'OUT_OF_COVERAGE'
  | 'BUSY'
  | 'NO_ELIGIBLE_TASKS'
  | 'HELPER_NOT_APPROVED'
  | 'KYC_NOT_APPROVED'
  | 'ACCOUNT_INACTIVE'
  | 'DOCUMENTS_NOT_APPROVED_OR_UNAVAILABLE';

export interface RebookEligibilityHelper {
  id: number;
  fullName: string;
  profilePictureUrl: string | null;
  profilePictureVersion: string | null;
  ratingAverage: number | null;
  ratingCount: number;
}

export interface RebookEligibilityTask {
  taskId: number;
  taskName: string;
}

export interface RebookEligibilityCategory {
  categoryId: number;
  categoryName: string;
  tasks: RebookEligibilityTask[];
}

export interface RebookEligibilityResponse {
  helper: RebookEligibilityHelper;
  eligible: boolean;
  reasons: string[];
  offeredCategories: RebookEligibilityCategory[];
  lastCompletedService: PreviousHelperLastCompletedService | null;
}

export interface EligibleHelper {
  helperId: number;
  displayName: string;
  profilePictureUrl: string | null;
  profilePictureVersion: string | null;
  rating: number | null;
  reviewCount: number;
  approximateDistanceMeters: number | null;
  availableNow: boolean;
  directBookingEligible: boolean;
}

export interface EligibleHelperDiscoveryParams {
  categoryId: number;
  taskId: number;
  latitude: number;
  longitude: number;
  page?: number;
  size?: number;
  /** Set to look for helpers who are free at a future time. */
  scheduledAt?: string;
  durationHours?: number;
}

export interface PublicHelper {
  id: number;
  fullName: string;
  photoObjectKey: string | null;
  ratingAverage: number | null;
  ratingCount: number;
  acceptanceRate: number | null;
  categories: string[];
}

export interface HelperReview {
  id: number;
  bookingId: number;
  score: number;
  comment: string | null;
  createdAt: string;
  helperReply: string | null;
}

// ============================================================================
// Booking Estimate, Creation, Lifecycle, Tracking & Feedback
// ============================================================================

export interface BookingEstimateRequest {
  categoryId: number;
  taskIds?: number[];
  latitude: number;
  longitude: number;
  addressText?: string;
  scheduledAt?: string;
  estimatedHours?: number;
}

export interface BookingEstimateResponse {
  categoryId: number;
  categoryName: string;
  taskIds: number[];
  estimatedHours: number;
  hourlyRate: number;
  basePrice: number;
  feeAmount: number;
  taxAmount: number;
  totalEstimate: number;
}

export interface CustomerBookingCreateRequest {
  categoryId: number;
  taskIds?: number[];
  addressText: string;
  latitude: number;
  longitude: number;
  scheduledAt?: string;
  estimatedHours?: number;
  bookingInstructions?: string;
}

export type BookingStatus =
  | 'SEARCHING'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'STARTED'
  | 'COMPLETED'
  | 'PAID'
  | 'CANCELLED'
  | 'NO_HELPER'
  | 'DISPUTED'
  | string;

export interface CustomerBookingDetail {
  id: number;
  customerId: number;
  dynamicPricing?: HistoricalPricingSnapshot | null;
  helperId?: number | null;
  helperName?: string | null;
  helperPhone?: string | null;
  categoryId: number;
  categoryName: string;
  bookingType: 'INSTANT' | 'SCHEDULED' | string;
  status: BookingStatus;
  displayState?: string;
  assignmentGeneration?: number;
  timeline?: {
    arrivedAt?: string | null;
    startedAt?: string | null;
    completedAt?: string | null;
  } | null;
  addressText: string;
  latitude: number;
  longitude: number;
  scheduledAt?: string | null;
  estimatedHours: number;
  hourlyRate: number;
  estimateAmount: number;
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
}

export interface BookingCancellationRequest {
  reason: string;
}

export interface BookingTracking {
  bookingId: number;
  status: BookingStatus;
  helperId: number | null;
  helperName: string | null;
  helperLatitude: number | null;
  helperLongitude: number | null;
  lastLocationAt: string | null;
}

export interface CustomerJobSession {
  bookingId: number;
  status: BookingStatus;
  startedAt: string | null;
  endedAt: string | null;
  elapsedMinutes: number;
}

export interface CustomerJobStartOtp {
  bookingId: number;
  code: string;
  expiresAt: string;
  message: string;
}

export interface CustomerOvertimeResponse {
  id: number;
  bookingId: number;
  additionalMinutes: number;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'EXPIRED' | 'NO_PENDING_REQUEST' | string;
  expiresAt: string | null;
}

export interface CustomerRatingRequest {
  score: number;
  comment?: string;
}

export type CustomerDisputeRequest = import('./dispute').CreateDisputeRequest;

// ============================================================================
// Billing & Payments
// ============================================================================

export interface PaymentSplit {
  commission: number;
  gatewayFee: number;
  gatewayTax: number;
  helperEarning: number;
  feeSource: string;
}

export interface BookingBill {
  bookingId: number;
  hourlyRate: number;
  minimumHours: number;
  actualMinutes: number;
  billableMinutes: number;
  subtotal: number;
  commissionPercent: number;
  commissionAmount: number;
  totalAmount: number;
  split: PaymentSplit;
  billingState: string | null;
  durationBasis: string | null;
  currency: string | null;
}

export interface CreatePaymentOrderRequest {
  bookingId: number;
}

export interface PaymentOrderResponse {
  paymentId: number;
  bookingId: number;
  provider: string;
  orderId: string;
  amount: number;
  amountPaise: number;
  currency: string;
  keyId: string | null;
  status: string;
}

export interface PaymentStatusResponse {
  paymentId: number;
  bookingId: number;
  status: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  amount: number;
  currency: string;
  bookingStatus: string;
  paidAt: string | null;
}
