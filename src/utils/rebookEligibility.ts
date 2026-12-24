import { parseApiError } from './apiError.ts';

const REBOOK_REASON_MESSAGES: Record<string, string> = {
  OFFLINE: 'This helper is offline right now',
  LOCATION_STALE: "We can't confirm this helper's location right now",
  OUT_OF_COVERAGE: 'This helper does not cover your address',
  BUSY: 'This helper is busy on another booking',
  NO_ELIGIBLE_TASKS: 'This helper has no services available for booking right now',
  HELPER_NOT_APPROVED: "This helper can't take bookings right now",
  KYC_NOT_APPROVED: "This helper can't take bookings right now",
  ACCOUNT_INACTIVE: "This helper can't take bookings right now",
  DOCUMENTS_NOT_APPROVED_OR_UNAVAILABLE: "This helper can't take bookings right now",
};

const REBOOK_503_CODES = new Set([
  'QUOTE_POLICY_UNAPPROVED',
  'CONFIRMATION_POLICY_UNAPPROVED',
  'DIRECT_DISPATCH_UNAVAILABLE',
  'HELPER_PRESENCE_UNAVAILABLE',
]);

export function getRebookEligibilityReasonMessages(reasons: readonly string[]): string[] {
  const seen = new Set<string>();
  const messages: string[] = [];

  for (const reason of reasons) {
    const normalized = typeof reason === 'string' ? reason.trim().toUpperCase() : '';
    if (!normalized) continue;

    const mapped =
      REBOOK_REASON_MESSAGES[normalized] ?? "This helper can't take bookings right now";

    if (!seen.has(mapped)) {
      seen.add(mapped);
      messages.push(mapped);
    }
  }

  return messages;
}

export function isBookingRebookable(
  status?: string | null,
  helperId?: number | null
): boolean {
  return (
    (status === 'COMPLETED' || status === 'PAID') &&
    typeof helperId === 'number' &&
    Number.isSafeInteger(helperId) &&
    helperId > 0
  );
}

export function getRebookEligibilityErrorMessage(error: unknown): string {
  const parsed = parseApiError(error);

  if (parsed.status === 503 && parsed.code && REBOOK_503_CODES.has(parsed.code)) {
    return 'Rebooking is temporarily unavailable, please try again';
  }

  if (parsed.status === 404 && parsed.code === 'REBOOK_HELPER_NOT_FOUND') {
    return 'This helper is no longer available for rebooking.';
  }

  if (parsed.status === 400 && parsed.code === 'VALIDATION_ERROR') {
    return parsed.userMessage || 'Please select a valid service address to check availability.';
  }

  return parsed.userMessage;
}
