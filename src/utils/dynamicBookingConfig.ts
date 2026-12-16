import type {
  BookingNumericConstraint,
  DynamicBookingField,
  ServiceBookingConfig,
  ServicePackage,
} from '../types/dynamicBooking';

import {
  isValidNumericConstraint,
} from './dynamicBookingConstraints.ts';

export const SUPPORTED_BOOKING_SCHEMA_VERSION = 1;

const isRecord = (
  value: unknown
): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value);

const isNonEmptyString = (
  value: unknown
): value is string =>
  typeof value === 'string' &&
  value.trim().length > 0;

const isFiniteNumber = (
  value: unknown
): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value);

const isPositiveInteger = (
  value: unknown
): value is number =>
  typeof value === 'number' &&
  Number.isSafeInteger(value) &&
  value > 0;

const isOptionalString = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  typeof value === 'string';

const isOptionalDisplayOrder = (
  value: unknown
): boolean =>
  value === undefined ||
  value === null ||
  (
    typeof value === 'number' &&
    Number.isSafeInteger(value)
  );

const isValidIdentifier = (
  value: unknown
): value is string =>
  isNonEmptyString(value) &&
  value === value.trim() &&
  !['__proto__', 'constructor', 'prototype'].includes(value);

const isOptionalStringArray = (
  value: unknown
): boolean =>
  value === undefined ||
  value === null ||
  (
    Array.isArray(value) &&
    value.every(isNonEmptyString)
  );

const hasUniqueValues = (
  values: string[]
): boolean =>
  new Set(values).size === values.length;

const isNumericConstraint = (
  value: unknown
): value is BookingNumericConstraint => {
  if (!isRecord(value)) return false;

  const {
    minimum,
    maximum,
    step,
    defaultValue,
    unitLabel,
  } = value;

  if (
    !isFiniteNumber(minimum) ||
    !isFiniteNumber(maximum) ||
    !isFiniteNumber(step) ||
    !isFiniteNumber(defaultValue) ||
    !isNonEmptyString(unitLabel)
  ) {
    return false;
  }

  return isValidNumericConstraint({
    minimum,
    maximum,
    step,
    defaultValue,
    unitLabel,
  });
};

const isBookingField = (
  value: unknown
): value is DynamicBookingField => {
  if (!isRecord(value)) return false;

  if (
    !isValidIdentifier(value.id) ||
    !isNonEmptyString(value.label) ||
    typeof value.required !== 'boolean' ||
    !isOptionalString(value.description) ||
    !isOptionalDisplayOrder(value.displayOrder)
  ) {
    return false;
  }

  switch (value.type) {
    case 'TEXT':
    case 'TEXTAREA':
      return (
        isOptionalString(value.placeholder) &&
        (
          value.maxLength === undefined ||
          isPositiveInteger(value.maxLength)
        )
      );

    case 'NUMBER': {
      const { minimum, maximum, step } = value;

      if (
        minimum !== undefined &&
        !isFiniteNumber(minimum)
      ) {
        return false;
      }

      if (
        maximum !== undefined &&
        !isFiniteNumber(maximum)
      ) {
        return false;
      }

      if (
        isFiniteNumber(minimum) &&
        isFiniteNumber(maximum) &&
        maximum < minimum
      ) {
        return false;
      }

      return (
        step === undefined ||
        (
          isFiniteNumber(step) &&
          step > 0
        )
      );
    }

    case 'SELECT':
    case 'MULTI_SELECT': {
      if (
        !Array.isArray(value.options) ||
        value.options.length === 0
      ) {
        return false;
      }

      const optionValues: string[] = [];

      for (const option of value.options) {
        if (
          !isRecord(option) ||
          !isNonEmptyString(option.value) ||
          !isNonEmptyString(option.label)
        ) {
          return false;
        }

        optionValues.push(option.value);
      }

      return hasUniqueValues(optionValues);
    }

    case 'BOOLEAN':
      return true;

    default:
      return false;
  }
};

const isServicePackage = (
  value: unknown
): value is ServicePackage => {
  if (!isRecord(value)) return false;

  return (
    isValidIdentifier(value.id) &&
    isNonEmptyString(value.name) &&
    typeof value.active === 'boolean' &&
    isOptionalString(value.description) &&
    isOptionalDisplayOrder(value.displayOrder) &&
    isOptionalStringArray(value.inclusions) &&
    (
      value.estimatedDurationMinutes === undefined ||
      value.estimatedDurationMinutes === null ||
      isPositiveInteger(value.estimatedDurationMinutes)
    )
  );
};

export const isDynamicBookingConfig = (
  value: unknown
): value is ServiceBookingConfig => {
  if (!isRecord(value)) return false;

  if (
    value.schemaVersion !==
      SUPPORTED_BOOKING_SCHEMA_VERSION ||
    !isPositiveInteger(value.categoryId) ||
    !isPositiveInteger(value.taskId) ||
    typeof value.supportsInstant !== 'boolean' ||
    typeof value.supportsScheduled !== 'boolean' ||
    !Array.isArray(value.fields)
  ) {
    return false;
  }

  const fieldIds: string[] = [];

  for (const field of value.fields) {
    if (!isBookingField(field)) return false;

    fieldIds.push(field.id);
  }

  if (!hasUniqueValues(fieldIds)) {
    return false;
  }

  switch (value.pricingModel) {
    case 'HOURLY':
      return isNumericConstraint(value.duration);

    case 'FIXED':
      return true;

    case 'QUANTITY':
      return isNumericConstraint(value.quantity);

    case 'PACKAGE': {
      if (!Array.isArray(value.packages)) {
        return false;
      }

      const packageIds: string[] = [];

      for (const item of value.packages) {
        if (!isServicePackage(item)) {
          return false;
        }

        packageIds.push(item.id);
      }

      return hasUniqueValues(packageIds);
    }

    default:
      return false;
  }
};

export const parseDynamicBookingConfig = (
  value: unknown
): ServiceBookingConfig | null =>
  isDynamicBookingConfig(value)
    ? value
    : null;