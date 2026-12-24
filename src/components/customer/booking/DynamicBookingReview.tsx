import React from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  BookingFieldValue,
  DynamicBookingField,
  ServiceBookingConfig,
} from '../../../types/dynamicBooking';

import type {
  DynamicQuoteRequest,
} from '../../../types/dynamicPricing';

import {
  isDynamicBookingConfig,
} from '../../../utils/dynamicBookingConfig';

import {
  isDynamicBookingDraftValid,
} from '../../../utils/dynamicBookingValidation';

interface DynamicBookingReviewProps {
  categoryName: string;
  serviceName: string;
  config: ServiceBookingConfig;
  request: DynamicQuoteRequest;
}

interface ReviewRowProps {
  label: string;
  value: string;
}

const ReviewRow = ({
  label,
  value,
}: ReviewRowProps) => (
  <View style={styles.reviewRow}>
    <Text style={styles.label}>
      {label}
    </Text>

    <Text style={styles.value}>
      {value}
    </Text>
  </View>
);

const formatFieldValue = (
  field: DynamicBookingField,
  value: BookingFieldValue | undefined
): string | null => {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  switch (field.type) {
    case 'TEXT':
    case 'TEXTAREA':
      return typeof value === 'string' &&
        value.trim()
        ? value.trim()
        : null;

    case 'NUMBER':
      return typeof value === 'number' &&
        Number.isFinite(value)
        ? String(value)
        : null;

    case 'BOOLEAN':
      return typeof value === 'boolean'
        ? value
          ? 'Yes'
          : 'No'
        : null;

    case 'SELECT': {
      if (typeof value !== 'string') {
        return null;
      }

      return (
        field.options.find(
          option => option.value === value
        )?.label ?? null
      );
    }

    case 'MULTI_SELECT': {
      if (
        !Array.isArray(value) ||
        value.length === 0
      ) {
        return null;
      }

      const labels = value.map(
        selectedValue =>
          field.options.find(
            option =>
              option.value === selectedValue
          )?.label
      );

      if (
        labels.some(
          label => label === undefined
        )
      ) {
        return null;
      }

      return labels.join(', ');
    }

    default:
      return null;
  }
};

const formatScheduledTime = (
  scheduledAt: string
): string | null => {
  const date = new Date(scheduledAt);

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  });
};

const pricingModelLabels = {
  HOURLY: 'Hourly pricing',
  FIXED: 'Fixed pricing',
  QUANTITY: 'Quantity-based pricing',
  PACKAGE: 'Package pricing',
} as const;

const ReviewUnavailable = () => (
  <View style={styles.card}>
    <Text
      accessibilityRole="header"
      style={styles.heading}
    >
      Review your booking
    </Text>

    <View style={styles.warningContainer}>
      <Text
        accessibilityLiveRegion="polite"
        style={styles.warningTitle}
      >
        Booking details incomplete
      </Text>

      <Text style={styles.warningDescription}>
        Please review your service requirements
        and booking details before continuing.
      </Text>
    </View>
  </View>
);

export const DynamicBookingReview = ({
  categoryName,
  serviceName,
  config,
  request,
}: DynamicBookingReviewProps) => {
  if (
    !isDynamicBookingConfig(config) ||
    !isDynamicBookingDraftValid(
      config,
      request.bookingDraft
    ) ||
    !categoryName.trim() ||
    !serviceName.trim() ||
    !request.addressText.trim()
  ) {
    return <ReviewUnavailable />;
  }

  const draft = request.bookingDraft;

  const isInstant =
    request.bookingMode === 'INSTANT';

  const isScheduled =
    request.bookingMode === 'SCHEDULED';

  if (
    (!isInstant && !isScheduled) ||
    (isInstant && !config.supportsInstant) ||
    (isScheduled && !config.supportsScheduled)
  ) {
    return <ReviewUnavailable />;
  }

  const scheduledTime =
    isScheduled && request.scheduledAt
      ? formatScheduledTime(
          request.scheduledAt
        )
      : null;

  if (
    (isScheduled && !scheduledTime) ||
    (isInstant && request.scheduledAt !== undefined)
  ) {
    return <ReviewUnavailable />;
  }

  const selectedPackage =
    config.pricingModel === 'PACKAGE'
      ? config.packages.find(
          item =>
            item.id === draft.packageId &&
            item.active
        )
      : undefined;

  const requirements = [...config.fields]
    .sort(
      (first, second) =>
        (first.displayOrder ?? 0) -
          (second.displayOrder ?? 0) ||
        first.id.localeCompare(second.id)
    )
    .map(field => ({
      id: field.id,
      label: field.label,
      value: formatFieldValue(
        field,
        Object.prototype.hasOwnProperty.call(
          draft.fieldValues,
          field.id
        )
          ? draft.fieldValues[field.id]
          : undefined
      ),
    }))
    .filter(
      requirement =>
        requirement.value !== null
    );

  return (
    <View style={styles.card}>
      <Text
        accessibilityRole="header"
        style={styles.heading}
      >
        Review your booking
      </Text>

      <View style={styles.serviceContainer}>
        <Text style={styles.serviceName}>
          {serviceName}
        </Text>

        <Text style={styles.categoryName}>
          {categoryName}
        </Text>

        <View style={styles.pricingBadge}>
          <Text style={styles.pricingBadgeText}>
            {pricingModelLabels[
              config.pricingModel
            ]}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text
        accessibilityRole="header"
        style={styles.sectionHeading}
      >
        Booking details
      </Text>

      {config.pricingModel === 'HOURLY' &&
        draft.durationHours !== undefined && (
          <ReviewRow
            label="Duration"
            value={
              `${draft.durationHours} ${
                config.duration.unitLabel
              }`
            }
          />
        )}

      {config.pricingModel === 'QUANTITY' &&
        draft.quantity !== undefined && (
          <ReviewRow
            label="Quantity"
            value={
              `${draft.quantity} ${
                config.quantity.unitLabel
              }`
            }
          />
        )}

      {config.pricingModel === 'PACKAGE' &&
        selectedPackage && (
          <View style={styles.packageContainer}>
            <ReviewRow
              label="Selected package"
              value={selectedPackage.name}
            />

            {!!selectedPackage.description?.trim() && (
              <Text style={styles.description}>
                {selectedPackage.description}
              </Text>
            )}

            {selectedPackage
              .estimatedDurationMinutes != null && (
              <ReviewRow
                label="Estimated duration"
                value={
                  `${selectedPackage
                    .estimatedDurationMinutes} minutes`
                }
              />
            )}

            {!!selectedPackage.inclusions?.length && (
              <View style={styles.inclusionsContainer}>
                <Text style={styles.label}>
                  Package includes
                </Text>

                {selectedPackage.inclusions.map(
                  (inclusion, index) => (
                    <Text
                      key={`${index}:${inclusion}`}
                      style={styles.inclusion}
                    >
                      {'\u2022 '}{inclusion}
                    </Text>
                  )
                )}
              </View>
            )}
          </View>
        )}

      <ReviewRow
        label="Booking mode"
        value={
          isInstant
            ? 'Instant booking'
            : 'Scheduled booking'
        }
      />

      {scheduledTime !== null && (
        <ReviewRow
          label="Scheduled time"
          value={scheduledTime}
        />
      )}

      <ReviewRow
        label="Service address"
        value={request.addressText}
      />

      {requirements.length > 0 && (
        <>
          <View style={styles.divider} />

          <Text
            accessibilityRole="header"
            style={styles.sectionHeading}
          >
            Service requirements
          </Text>

          {requirements.map(requirement => (
            <ReviewRow
              key={requirement.id}
              label={requirement.label}
              value={requirement.value ?? ''}
            />
          ))}
        </>
      )}

      <View style={styles.divider} />

      <Text style={styles.footer}>
        Please verify your booking details
        before confirming your service.
      </Text>
    </View>
  );
};

export default DynamicBookingReview;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E5EF',
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },

  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#201A2E',
  },

  serviceContainer: {
    gap: 6,
  },

  serviceName: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700',
    color: '#201A2E',
  },

  categoryName: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6B6577',
  },

  pricingBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1ECFA',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 4,
  },

  pricingBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#151629',
  },

  divider: {
    height: 1,
    backgroundColor: '#ECE9F1',
    marginVertical: 2,
  },

  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#201A2E',
  },

  reviewRow: {
    gap: 4,
  },

  label: {
    fontSize: 13,
    lineHeight: 19,
    color: '#6B6577',
  },

  value: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: '#201A2E',
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B6577',
  },

  packageContainer: {
    backgroundColor: '#F1F2F6',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },

  inclusionsContainer: {
    gap: 6,
  },

  inclusion: {
    fontSize: 13,
    lineHeight: 20,
    color: '#40394E',
  },

  footer: {
    fontSize: 12,
    lineHeight: 19,
    color: '#746E80',
  },

  warningContainer: {
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },

  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },

  warningDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: '#92400E',
  },
});