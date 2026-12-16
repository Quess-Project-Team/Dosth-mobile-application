import type {
  BookingFieldValue,
  DynamicBookingDraft,
  DynamicBookingErrors,
  DynamicBookingField,
  ServiceBookingConfig,
} from '../types/dynamicBooking';

import {
  isValidNumericValue,
} from './dynamicBookingConstraints.ts';

import {
  isDynamicBookingConfig,
} from './dynamicBookingConfig.ts';

const EPSILON = 0.00000001;

const isEmptyValue = (
  value: BookingFieldValue | undefined
): boolean =>
  value === undefined ||
  value === null ||
  (
    typeof value === 'string' &&
    value.trim().length === 0
  ) ||
  (
    Array.isArray(value) &&
    value.length === 0
  );

export const validateDynamicBookingField = (
  field: DynamicBookingField,
  value: BookingFieldValue | undefined
): string | null => {
  if (isEmptyValue(value)) {
    return field.required
      ? `${field.label} is required.`
      : null;
  }

  switch (field.type) {
    case 'TEXT':
    case 'TEXTAREA': {
      if (typeof value !== 'string') {
        return `Enter valid text for ${field.label}.`;
      }

      if (
        field.maxLength !== undefined &&
        value.length > field.maxLength
      ) {
        return `${field.label} must not exceed ${field.maxLength} characters.`;
      }

      return null;
    }

    case 'NUMBER': {
      if (
        typeof value !== 'number' ||
        !Number.isFinite(value)
      ) {
        return `Enter a valid number for ${field.label}.`;
      }

      if (
        field.minimum !== undefined &&
        value < field.minimum
      ) {
        return `${field.label} must be at least ${field.minimum}.`;
      }

      if (
        field.maximum !== undefined &&
        value > field.maximum
      ) {
        return `${field.label} must not exceed ${field.maximum}.`;
      }

      if (field.step !== undefined) {
        const base = field.minimum ?? 0;
        const steps = (value - base) / field.step;

        if (
          !Number.isFinite(steps) ||
          Math.abs(steps - Math.round(steps)) > EPSILON
        ) {
          return `${field.label} must follow increments of ${field.step}.`;
        }
      }

      return null;
    }

    case 'SELECT': {
      if (
        typeof value !== 'string' ||
        !field.options.some(
          option => option.value === value
        )
      ) {
        return `Select a valid option for ${field.label}.`;
      }

      return null;
    }

    case 'MULTI_SELECT': {
      if (!Array.isArray(value)) {
        return `Select valid options for ${field.label}.`;
      }

      if (new Set(value).size !== value.length) {
        return `${field.label} contains duplicate selections.`;
      }

      const hasInvalidOption = value.some(
        selectedValue =>
          typeof selectedValue !== 'string' ||
          !field.options.some(
            option => option.value === selectedValue
          )
      );

      if (hasInvalidOption) {
        return `Select valid options for ${field.label}.`;
      }

      return null;
    }

    case 'BOOLEAN':
      return typeof value === 'boolean'
        ? null
        : `Select a valid answer for ${field.label}.`;

    default:
      return 'Unsupported booking field.';
  }
};

export const validateDynamicBookingDraft = (
  config: ServiceBookingConfig,
  draft: DynamicBookingDraft
): DynamicBookingErrors => {
  const errors: DynamicBookingErrors =
    Object.create(null);

  if (!isDynamicBookingConfig(config)) {
    errors.configuration =
      'This service configuration is invalid.';

    return errors;
  }

  if (
    draft.categoryId !== config.categoryId ||
    draft.taskId !== config.taskId ||
    draft.schemaVersion !== config.schemaVersion
  ) {
    errors.configuration =
      'Service configuration has changed. Please reload.';

    return errors;
  }

  if (
    !config.supportsInstant &&
    !config.supportsScheduled
  ) {
    errors.availability =
      'This service is currently unavailable.';
  }

  switch (config.pricingModel) {
    case 'HOURLY':
      if (
        typeof draft.durationHours !== 'number' ||
        !isValidNumericValue(
          draft.durationHours,
          config.duration
        )
      ) {
        errors.durationHours =
          'Select a valid service duration.';
      }

      break;

    case 'QUANTITY':
      if (
        typeof draft.quantity !== 'number' ||
        !isValidNumericValue(
          draft.quantity,
          config.quantity
        )
      ) {
        errors.quantity =
          'Select a valid service quantity.';
      }

      break;

    case 'PACKAGE':
      if (
        typeof draft.packageId !== 'string' ||
        !config.packages.some(
          item =>
            item.id === draft.packageId &&
            item.active
        )
      ) {
        errors.packageId =
          'Select an available service package.';
      }

      break;

    case 'FIXED':
      break;
  }

  if (
    (
      config.pricingModel !== 'HOURLY' &&
      draft.durationHours !== undefined
    ) ||
    (
      config.pricingModel !== 'QUANTITY' &&
      draft.quantity !== undefined
    ) ||
    (
      config.pricingModel !== 'PACKAGE' &&
      draft.packageId !== undefined
    )
  ) {
    errors.pricingModel =
      'Booking contains incompatible pricing inputs.';
  }

  if (
    !draft.fieldValues ||
    typeof draft.fieldValues !== 'object' ||
    Array.isArray(draft.fieldValues)
  ) {
    errors.fieldValues =
      'Booking field values are invalid.';

    return errors;
  }

  const configuredFieldIds = new Set(
    config.fields.map(field => field.id)
  );

  for (const fieldId of Object.keys(draft.fieldValues)) {
    if (!configuredFieldIds.has(fieldId)) {
      errors.fieldValues =
        'Booking contains outdated service fields.';

      break;
    }
  }

  for (const field of config.fields) {
    const value = Object.prototype.hasOwnProperty.call(
      draft.fieldValues,
      field.id
    )
      ? draft.fieldValues[field.id]
      : undefined;

    const error = validateDynamicBookingField(
      field,
      value
    );

    if (error) {
      errors[`field:${field.id}`] = error;
    }
  }

  return errors;
};

export const isDynamicBookingDraftValid = (
  config: ServiceBookingConfig,
  draft: DynamicBookingDraft
): boolean =>
  Object.keys(
    validateDynamicBookingDraft(config, draft)
  ).length === 0;