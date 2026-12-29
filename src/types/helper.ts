import type { ScheduledFulfilment } from './scheduled';
import type { KycCategory } from './kyc';

// ============================================================================
// Helper Mobile Profile, Availability, Location & Dashboard (snake_case DTOs)
// ============================================================================

import type { HistoricalPricingSnapshot } from './dynamicPricing';

export interface HelperProfile {
  helper_id: number;
  full_name: string;
  nickname: string | null;
  phone: string;
  photo_object_key: string | null;
  approval_status: string;
  kyc_status: string;
  rating_average: number | null;
  rating_count: number;
  acceptance_rate: number | null;
  categories: KycCategory[];
  created_at: string;
  updated_at: string;
  account_status: string;
  has_profile_picture?: boolean;
  profile_picture_version?: number | null;
}

export interface HelperCategoriesResponse {
  available: KycCategory[];
  selected: KycCategory[];
}

export interface HelperLocation {
  latitude: number;
  longitude: number;
  accuracy_meters: number;
  captured_at: string;
  received_at: string;
  fresh_until: string;
}

export interface HelperAvailability {
  status: 'ONLINE' | 'OFFLINE' | string;
  eligible: boolean;
  dispatch_ready?: boolean;
  reasons: string[];
  expires_at: string | null;
  location_fresh: boolean;
  location: HelperLocation | null;
  server_time: string;
  presence_lease_seconds: number;
  location_max_age_seconds: number;
}

export interface HelperActiveBooking {
  booking_id: number;
  status: string;
  booking_type: string;
  category: string;
  scheduled_at: string | null;
  started_at: string | null;
}

export interface HelperEarningsTotals {
  billed_jobs: number;
  unbilled_completed_jobs_all_time: number;
  subtotal: number;
  commission: number;
  calculated_net: number;
  verified_paid_net: number;
  pending_net: number;
  settlement_verification_available: boolean;
}

// HelperLedgerEntryResponse & HelperEarningsResponse use camelCase on backend
export interface HelperLedgerEntry {
  id: number;
  bookingId: number;
  paymentId: number;
  amount: number;
  createdAt: string;
  currency: string | null;
  entryType: string | null;
  grossAmount: number | null;
  commissionAmount: number | null;
  gatewayFeeAmount: number | null;
  gatewayTaxAmount: number | null;
  totalDeductions: number | null;
  paymentStatus: string | null;
}

export interface HelperEarningsResponse {
  totalEarned: number;
  totalJobs: number;
  entries: HelperLedgerEntry[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  currency: string | null;
  grossAmount: number | null;
  commissionAmount: number | null;
  gatewayFeeAmount: number | null;
  gatewayTaxAmount: number | null;
  totalDeductions: number | null;
  adjustmentAmount: number | null;
  earningsSource: string;
  payoutStatus: string;
  dateBasis: string;
  from: string | null;
  to: string | null;
  zone: string;
  period: string;
  serverTime: string | null;
}

export interface HelperDashboard {
  profile: HelperProfile;
  availability: HelperAvailability;
  completed_jobs: number;
  active_booking_count: number;
  active_bookings: HelperActiveBooking[];
  earnings: HelperEarningsTotals;
  today_earnings: HelperEarningsResponse;
  server_time: string;
}

export interface HelperLocationRequest {
  latitude: number;
  longitude: number;
  accuracy_meters: number;
  captured_at: string;
}

// ============================================================================
// Helper Reviews (GET /api/v1/helpers/me/reviews)
// ============================================================================

export interface HelperSelfReview {
  id: number;
  booking_id: number;
  score: number;
  comment: string | null;
  created_at: string;
}

export interface HelperWorkflowPage<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  dateBasis?: string | null;
  zone?: string | null;
  from?: string | null;
  to?: string | null;
}

// ============================================================================
// Helper Workflow DTOs (active when helper.workflows.enabled=true)
// ============================================================================

export interface HelperJobOfferTask {
  task_id: number;
  name: string;
  quantity: number;
}

export interface HelperJobOfferPricePreview {
  hourly_rate: number;
  estimated_hours: number;
  estimate_amount: number;
}

export interface HelperJobOffer {
  id: number;
  booking_id: number;
  status: string;
  dynamic_pricing?: HistoricalPricingSnapshot | null;
  dynamicPricing?: HistoricalPricingSnapshot | null;
  created_at: string;
  expires_at: string;
  category: string;
  estimated_hours: number;
  estimate_amount: number;
  latitude: number | null;
  longitude: number | null;
  booking_type: string;
  scheduled_at: string | null;
  tasks: HelperJobOfferTask[];
  price_preview: HelperJobOfferPricePreview | null;
  location_visibility: string;
  server_time: string;
  expires_in_seconds: number;
  future_commitment_required?: boolean;
  /** DIRECT when the customer picked this helper. */
  assignment_mode?: string;
}

export interface HelperWorkflowBooking {
  id: number;
  customer_id: number;
  helper_id: number | null;
  category_id: number;
  category: string;
  booking_type: string;
  status: string;
  dynamic_pricing?: HistoricalPricingSnapshot | null;
  dynamicPricing?: HistoricalPricingSnapshot | null;
  address: string;
  latitude: number;
  longitude: number;
  scheduled_at: string | null;
  estimated_hours: number;
  hourly_rate: number;
  started_at: string | null;
  ended_at: string | null;
  // Optional fields included when HelperBookingViewService.View is returned
  display_state?: string;
  assignment_generation?: number;
  timeline?: {
    arrived_at?: string | null;
    started_at?: string | null;
  } | null;
  elapsed_seconds?: number;
  customer_name?: string | null;
  tasks?: HelperJobOfferTask[] | null;
  scheduled_fulfilment?: ScheduledFulfilment | null;
  estimate_amount?: number;
  price_preview?: { gross_amount?: number; estimate_amount?: number } | null;
  recorded_bill?: {
    id?: number;
    bookingId?: number;
    actualMinutes: number;
    billableMinutes: number;
    totalAmount: number;
  } | null;
  billing_summary?: {
    bookingId?: number;
    actualMinutes: number;
    billableMinutes: number;
    totalAmount: number;
    billingState?: string | null;
    split?: {
      helperEarning: number;
    } | null;
  } | null;
  posted_earnings?: HelperEarningsResponse | null;
  earnings_state?: string;
}

export interface HelperBookingRoute {
  provider: string;
  distanceType: 'ROAD' | 'STRAIGHT_LINE';
  distanceMeters: number;
  durationSeconds: number | null;
  encodedPolyline: string | null;
  assignmentGeneration: number;
  locationFresh: boolean;
  calculatedAt: string;
  degradedReason: string | null;
}

export interface HelperOfferDecision {
  booking_id: number;
  status: string;
  responded_at: string;
  server_time: string;
}

export interface HelperOvertimeResult {
  id: number;
  booking_id: number;
  minutes: number;
  status: string;
  expires_at: string;
}

export interface HelperAvailabilityPreferences {
  windows: HelperAvailabilityWindow[];
  /** False: never set, so unrestricted. True with no windows: unavailable. */
  availability_configured: boolean;
}

export interface HelperAvailabilityWindow {
  starts_at: string;
  ends_at: string;
  zone_id: string;
}
