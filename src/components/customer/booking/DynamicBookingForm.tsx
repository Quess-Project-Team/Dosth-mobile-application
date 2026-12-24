import React from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  BookingFieldValue,
  DynamicBookingDraft,
  DynamicBookingErrors,
  ServiceBookingConfig,
} from '../../../types/dynamicBooking';

import {
  isDynamicBookingConfig,
} from '../../../utils/dynamicBookingConfig';

import BookingNumericSelector from './BookingNumericSelector';
import BookingPackageSelector from './BookingPackageSelector';
import DynamicBookingFieldInput from './DynamicBookingFieldInput';

interface DynamicBookingFormProps {
  config: ServiceBookingConfig;
  draft: DynamicBookingDraft;
  onChange: (draft: DynamicBookingDraft) => void;
  errors?: DynamicBookingErrors;
  disabled?: boolean;
  resetKey?: number;
}

export default function DynamicBookingForm({
  config,
  draft,
  onChange,
  errors = {},
  disabled = false,
  resetKey = 0,
}: DynamicBookingFormProps) {
  if (
    !isDynamicBookingConfig(config) ||
    draft.categoryId !== config.categoryId ||
    draft.taskId !== config.taskId ||
    draft.schemaVersion !== config.schemaVersion
  ) {
    return (
      <View style={styles.unavailableCard}>
        <Text style={styles.error}>
          Service configuration is unavailable.
          Please reload and try again.
        </Text>
      </View>
    );
  }

  if (
    !config.supportsInstant &&
    !config.supportsScheduled
  ) {
    return (
      <View style={styles.unavailableCard}>
        <Text style={styles.error}>
          This service is currently unavailable.
        </Text>
      </View>
    );
  }

  const sortedFields = [...config.fields].sort(
    (a, b) => {
      const orderA = a.displayOrder ?? 0;
      const orderB = b.displayOrder ?? 0;

      return (
        orderA - orderB ||
        a.id.localeCompare(b.id)
      );
    }
  );

  const updateFieldValue = (
    fieldId: string,
    value: BookingFieldValue
  ) => {
    if (disabled) return;

    onChange({
      ...draft,
      fieldValues: {
        ...draft.fieldValues,
        [fieldId]: value,
      },
    });
  };

  const renderPricingInput = () => {
    switch (config.pricingModel) {
      case 'HOURLY':
        return (
          <BookingNumericSelector
            label="Service duration"
            description="Choose your required service duration."
            value={
              draft.durationHours ??
              config.duration.defaultValue
            }
            constraint={config.duration}
            disabled={disabled}
            error={errors.durationHours}
            onChange={durationHours => {
              if (disabled) return;

              onChange({
                ...draft,
                durationHours,
              });
            }}
          />
        );

      case 'QUANTITY':
        return (
          <BookingNumericSelector
            label="Service quantity"
            description="Choose the required quantity."
            value={
              draft.quantity ??
              config.quantity.defaultValue
            }
            constraint={config.quantity}
            disabled={disabled}
            error={errors.quantity}
            onChange={quantity => {
              if (disabled) return;

              onChange({
                ...draft,
                quantity,
              });
            }}
          />
        );

      case 'PACKAGE':
        return (
          <BookingPackageSelector
            packages={config.packages}
            selectedPackageId={draft.packageId}
            disabled={disabled}
            error={errors.packageId}
            onChange={packageId => {
              if (disabled) return;

              onChange({
                ...draft,
                packageId,
              });
            }}
          />
        );

      case 'FIXED':
        return (
          <View style={styles.fixedPriceCard}>
            <Text style={styles.fixedPriceTitle}>
              Fixed-price service
            </Text>

            <Text style={styles.description}>
              Your service price will be provided
              in the booking estimate.
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  const generalErrors = Object.entries(errors)
    .filter(([key]) =>
      !key.startsWith('field:') &&
      ![
        'durationHours',
        'quantity',
        'packageId',
      ].includes(key)
    );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Configure your service
      </Text>

      <Text style={styles.description}>
        Select your service requirements below.
      </Text>

      <View style={styles.pricingSection}>
        {renderPricingInput()}
      </View>

      {sortedFields.length > 0 ? (
        <View style={styles.fieldsSection}>
          <Text style={styles.sectionTitle}>
            Service requirements
          </Text>

          {sortedFields.some(
            field => field.required
          ) ? (
            <Text style={styles.description}>
              Fields marked with * are required.
            </Text>
          ) : null}

          {sortedFields.map(field => (
            <DynamicBookingFieldInput
              key={
                `${config.categoryId}:` +
                `${config.taskId}:` +
                `${config.schemaVersion}:` +
                `${resetKey}:${field.id}:${field.type}`
              }
              field={field}
              value={
                Object.prototype.hasOwnProperty.call(
                  draft.fieldValues,
                  field.id
                )
                  ? draft.fieldValues[field.id]
                  : null
              }
              disabled={disabled}
              error={errors[`field:${field.id}`]}
              onChange={value =>
                updateFieldValue(field.id, value)
              }
            />
          ))}
        </View>
      ) : null}

      {generalErrors.length > 0 ? (
        <View style={styles.errorCard}>
          {generalErrors.map(([key, message]) => (
            <Text
              key={key}
              style={styles.error}
              accessibilityLiveRegion="polite"
            >
              {message}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 8,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#151629',
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    color: '#5F667A',
  },

  pricingSection: {
    marginTop: 8,
  },

  fieldsSection: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },

  fixedPriceCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },

  fixedPriceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },

  unavailableCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F2C6C2',
    borderRadius: 12,
    padding: 16,
  },

  errorCard: {
    backgroundColor: '#FFF4F2',
    borderWidth: 1,
    borderColor: '#F2C6C2',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },

  error: {
    fontSize: 12,
    lineHeight: 18,
    color: '#B42318',
  },
});