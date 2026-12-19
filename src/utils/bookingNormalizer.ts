import type { CustomerBookingDetail, PageResponse } from '../types/customer';
import type { HistoricalPricingSnapshot } from '../types/dynamicPricing';
import { resolveHistoricalPricingAliases } from './historicalPricing.ts';
/**
 * Normalizes a booking payload from either:
 * - CustomerBookingLifecycleController / POST /bookings (camelCase CustomerBookingDetailResponse)
 * - HelperWorkflowController when helper.workflows.enabled=true (snake_case HelperBookingViewService.View)
 */
export function normalizeCustomerBookingDetail(raw: unknown): CustomerBookingDetail {
  const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;

  const aliasResolution = resolveHistoricalPricingAliases(
    item.dynamicPricing,
    item.dynamic_pricing
  );
  const dynamicPricing = (
    aliasResolution.status === 'LEGACY'
      ? null
      : aliasResolution.status === 'INVALID'
        ? {}
        : (item.dynamicPricing ?? item.dynamic_pricing ?? null)
  ) as HistoricalPricingSnapshot | null;

  if ('categoryName' in item || 'addressText' in item) {
    return {
      ...item,
      dynamicPricing,
    } as CustomerBookingDetail;
  }

  const timeline =
    item.timeline && typeof item.timeline === 'object'
      ? (item.timeline as Record<string, any>)
      : null;
  const pricePreview =
    item.price_preview && typeof item.price_preview === 'object'
      ? (item.price_preview as Record<string, any>)
      : null;
  const billingSummary =
    item.billing_summary && typeof item.billing_summary === 'object'
      ? (item.billing_summary as Record<string, any>)
      : null;
  const recordedBill =
    item.recorded_bill && typeof item.recorded_bill === 'object'
      ? (item.recorded_bill as Record<string, any>)
      : null;

  return {
    id: Number(item.id ?? 0),
    customerId: Number(item.customer_id ?? 0),
    helperId: item.helper_id ?? null,
    helperName: item.helper_name ?? null,
    helperPhone: item.helper_phone ?? null,
    categoryId: Number(item.category_id ?? 0),
    categoryName: String(item.category ?? ''),
    bookingType: String(item.booking_type ?? 'INSTANT'),
    status: String(item.status ?? ''),
    displayState: String(item.display_state ?? item.status ?? ''),
    assignmentGeneration: Number(item.assignment_generation ?? 0),
    timeline: timeline ? {
      arrivedAt: timeline.arrived_at ?? null,
      startedAt: timeline.started_at ?? null,
      completedAt: timeline.completed_at ?? null,
    } : null,
    addressText: String(item.address ?? ''),
    latitude: Number(item.latitude ?? 0),
    longitude: Number(item.longitude ?? 0),
    scheduledAt: item.scheduled_at ?? null,
    estimatedHours: Number(item.estimated_hours ?? 0),
    hourlyRate: Number(item.hourly_rate ?? pricePreview?.hourly_rate ?? 0),
    estimateAmount: Number(
      billingSummary?.totalAmount ??
      recordedBill?.totalAmount ??
      pricePreview?.gross_amount ??
      0
    ),
    startedAt: item.started_at ?? timeline?.started_at ?? null,
    endedAt: item.ended_at ?? timeline?.completed_at ?? null,
    createdAt: String(timeline?.created_at ?? item.scheduled_at ?? ''),
    dynamicPricing,
  };
}

/**
 * Normalizes a paginated booking response from either CustomerPageResponse or HelperWorkflowDtos.Page.
 */
export function normalizeCustomerBookingPage(
  raw: unknown
): PageResponse<CustomerBookingDetail> {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const content = Array.isArray(data.content)
    ? data.content.map(normalizeCustomerBookingDetail)
    : [];
  const page = Number(data.page ?? 0);
  const size = Number(data.size ?? 20);
  const totalElements = Number(data.totalElements ?? content.length);
  const totalPages =
    typeof data.totalPages === 'number'
      ? data.totalPages
      : size > 0
        ? Math.ceil(totalElements / size)
        : 0;

  return {
    content,
    page,
    size,
    totalElements,
    totalPages,
    first: typeof data.first === 'boolean' ? data.first : page <= 0,
    last:
      typeof data.last === 'boolean'
        ? data.last
        : totalPages <= 1 || page >= totalPages - 1,
  };
}
