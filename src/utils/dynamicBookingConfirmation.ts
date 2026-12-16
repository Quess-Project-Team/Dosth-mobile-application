import type {
  ServiceBookingConfig,
} from '../types/dynamicBooking';

import type {
  DynamicQuoteRequest,
  DynamicBookingConfirmationRequest,
} from '../types/dynamicPricing';

import type {
  DynamicQuoteSnapshot,
} from './dynamicQuoteSnapshot';

import {
  isDynamicBookingConfig,
} from './dynamicBookingConfig.ts';

import {
  isDynamicBookingDraftValid,
} from './dynamicBookingValidation.ts';

import {
  isQuoteSnapshotUsable,
} from './dynamicQuoteSnapshot.ts';

export type BookingConfirmationError =
  | 'INVALID_CONFIGURATION'
  | 'INVALID_BOOKING_DETAILS'
  | 'INVALID_BOOKING_MODE'
  | 'INVALID_SCHEDULE'
  | 'INVALID_ADDRESS'
  | 'INVALID_COORDINATES'
  | 'INVALID_OFFER'
  | 'INVALID_QUOTE'
  | 'UNSUPPORTED_CURRENCY'
  | 'ALREADY_SUBMITTING'
  | 'INVALID_IDEMPOTENCY_KEY'
  | 'INVALID_CURRENT_TIME';

export interface BookingConfirmationContext {
  config: ServiceBookingConfig;
  request: DynamicQuoteRequest;
  snapshot: DynamicQuoteSnapshot | null;
  latestRequestId: number;
  isSubmitting: boolean;
  now?: number;
}

export type BookingConfirmationValidation =
  | {
      valid: true;
    }
  | {
      valid: false;
      code: BookingConfirmationError;
      message: string;
    };

export type BookingConfirmationPreparation =
  | {
      valid: true;
      payload: DynamicBookingConfirmationRequest;
    }
  | {
      valid: false;
      code: BookingConfirmationError;
      message: string;
    };

const failure = (
  code: BookingConfirmationError,
  message: string
): BookingConfirmationValidation & {
  valid: false;
} => ({
  valid: false,
  code,
  message,
});

const isValidIdentifier = (
  value: unknown
): value is string => (
  typeof value === 'string' &&
  value.length > 0 &&
  value === value.trim() &&
  ![
    '__proto__',
    'constructor',
    'prototype',
  ].includes(value)
);

const isValidScheduledTimestamp = (
  value: unknown,
  now: number
): boolean => {
  if (typeof value !== 'string') {
    return false;
  }

  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/
      .exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const timezone = match[7];

  if (
    year < 1000 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return false;
  }

  const daysInMonth = new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();

  if (day > daysInMonth) {
    return false;
  }

  if (timezone !== 'Z') {
    const offsetHour = Number(
      timezone.slice(1, 3)
    );

    const offsetMinute = Number(
      timezone.slice(4, 6)
    );

    if (
      offsetHour > 14 ||
      offsetMinute > 59 ||
      (
        offsetHour === 14 &&
        offsetMinute !== 0
      )
    ) {
      return false;
    }
  }

  const timestamp = Date.parse(value);

  return (
    Number.isFinite(timestamp) &&
    timestamp > now
  );
};

const hasValidCoordinates = (
  latitude: number,
  longitude: number
): boolean => (
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180
);

export const validateBookingConfirmation = ({
  config,
  request,
  snapshot,
  latestRequestId,
  isSubmitting,
  now = Date.now(),
}: BookingConfirmationContext):
  BookingConfirmationValidation => {
  if (isSubmitting) {
    return failure(
      'ALREADY_SUBMITTING',
      'Your booking is already being submitted.'
    );
  }

  if (!Number.isFinite(now)) {
    return failure(
      'INVALID_CURRENT_TIME',
      'Unable to verify the booking time.'
    );
  }

  if (!isDynamicBookingConfig(config)) {
    return failure(
      'INVALID_CONFIGURATION',
      'This service is currently unavailable.'
    );
  }

  if (
    !request ||
    !request.bookingDraft ||
    !isDynamicBookingDraftValid(
      config,
      request.bookingDraft
    )
  ) {
    return failure(
      'INVALID_BOOKING_DETAILS',
      'Please complete your booking requirements.'
    );
  }

  switch (request.bookingMode) {
    case 'INSTANT':
      if (!config.supportsInstant) {
        return failure(
          'INVALID_BOOKING_MODE',
          'Instant booking is unavailable for this service.'
        );
      }

      if (request.scheduledAt !== undefined) {
        return failure(
          'INVALID_SCHEDULE',
          'Instant bookings cannot contain a scheduled time.'
        );
      }

      break;

    case 'SCHEDULED':
      if (!config.supportsScheduled) {
        return failure(
          'INVALID_BOOKING_MODE',
          'Scheduled booking is unavailable for this service.'
        );
      }

      if (
        !isValidScheduledTimestamp(
          request.scheduledAt,
          now
        )
      ) {
        return failure(
          'INVALID_SCHEDULE',
          'Please select a valid future booking time.'
        );
      }

      break;

    default:
      return failure(
        'INVALID_BOOKING_MODE',
        'Please select a supported booking mode.'
      );
  }

  if (
    typeof request.addressText !== 'string' ||
    !request.addressText.trim()
  ) {
    return failure(
      'INVALID_ADDRESS',
      'Please select a valid service address.'
    );
  }

  if (
    !hasValidCoordinates(
      request.latitude,
      request.longitude
    )
  ) {
    return failure(
      'INVALID_COORDINATES',
      'The selected service location is invalid.'
    );
  }

  if (
    request.offerId !== undefined &&
    !isValidIdentifier(request.offerId)
  ) {
    return failure(
      'INVALID_OFFER',
      'Please select a valid booking offer.'
    );
  }

  if (
    !snapshot ||
    !isQuoteSnapshotUsable(
      snapshot,
      latestRequestId,
      request,
      config.pricingModel,
      now
    )
  ) {
    return failure(
      'INVALID_QUOTE',
      'Please request a valid and updated booking estimate.'
    );
  }

  if (
    snapshot.quote.breakdown.currency !== 'INR'
  ) {
    return failure(
      'UNSUPPORTED_CURRENCY',
      'The booking estimate uses an unsupported currency.'
    );
  }

  return {
    valid: true,
  };
};

export const canConfirmDynamicBooking = (
  context: BookingConfirmationContext
): boolean => (
  validateBookingConfirmation(context).valid
);

export const isValidBookingIdempotencyKey = (
  value: unknown
): value is string => (
  typeof value === 'string' &&
  /^[A-Za-z0-9][A-Za-z0-9_-]{15,127}$/
    .test(value)
);

export const prepareDynamicBookingConfirmation = (
  context: BookingConfirmationContext,
  idempotencyKey: string
): BookingConfirmationPreparation => {
  const validation =
    validateBookingConfirmation(context);

  if (!validation.valid) {
    return validation;
  }

  if (
    !isValidBookingIdempotencyKey(
      idempotencyKey
    )
  ) {
    return failure(
      'INVALID_IDEMPOTENCY_KEY',
      'Unable to prepare a safe booking submission.'
    );
  }

  const snapshot = context.snapshot;

  if (!snapshot) {
    return failure(
      'INVALID_QUOTE',
      'Please request a new booking estimate.'
    );
  }

  return {
    valid: true,

    payload: {
      quoteId: snapshot.quote.quoteId,
      idempotencyKey,
    },
  };
};