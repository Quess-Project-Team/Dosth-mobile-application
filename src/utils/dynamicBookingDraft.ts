import type {
  BookingFieldValue,
  DynamicBookingDraft,
  ServiceBookingConfig,
} from '../types/dynamicBooking';

import {
  isValidNumericConstraint,
} from './dynamicBookingConstraints.ts';

export const createDynamicBookingDraft = (
  config: ServiceBookingConfig
): DynamicBookingDraft | null => {
  const fieldValues: Record<string, BookingFieldValue> =
    Object.create(null);

  for (const field of config.fields) {
    if (
      !field.id.trim() ||
      Object.prototype.hasOwnProperty.call(
        fieldValues,
        field.id
      )
    ) {
      return null;
    }

    switch (field.type) {
      case 'TEXT':
      case 'TEXTAREA':
        fieldValues[field.id] = '';
        break;

      case 'NUMBER':
      case 'SELECT':
      case 'BOOLEAN':
        fieldValues[field.id] = null;
        break;

      case 'MULTI_SELECT':
        fieldValues[field.id] = [];
        break;

      default:
        return null;
    }
  }

  const draft: DynamicBookingDraft = {
    categoryId: config.categoryId,
    taskId: config.taskId,
    schemaVersion: config.schemaVersion,
    fieldValues,
  };

  switch (config.pricingModel) {
    case 'HOURLY':
      if (!isValidNumericConstraint(config.duration)) {
        return null;
      }

      draft.durationHours = config.duration.defaultValue;
      break;

    case 'QUANTITY':
      if (!isValidNumericConstraint(config.quantity)) {
        return null;
      }

      draft.quantity = config.quantity.defaultValue;
      break;

    case 'FIXED':
    case 'PACKAGE':
      break;

    default:
      return null;
  }

  return draft;
};