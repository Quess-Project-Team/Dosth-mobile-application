/**
 * Proposed R2 dynamic booking contracts.
 *
 * Frontend preparation only.
 * Backend contract approval is pending.
 */

export type ServicePricingModel =
  | 'HOURLY'
  | 'FIXED'
  | 'QUANTITY'
  | 'PACKAGE';

export interface BookingNumericConstraint {
  minimum: number;
  maximum: number;
  step: number;
  defaultValue: number;
  unitLabel: string;
}

export interface BookingFieldOption {
  value: string;
  label: string;
}

interface BookingFieldBase {
  id: string;
  label: string;
  required: boolean;
  description?: string | null;
  displayOrder?: number | null;
}

export type DynamicBookingField =
  | (BookingFieldBase & {
      type: 'TEXT' | 'TEXTAREA';
      placeholder?: string | null;
      maxLength?: number;
    })
  | (BookingFieldBase & {
      type: 'NUMBER';
      minimum?: number;
      maximum?: number;
      step?: number;
    })
  | (BookingFieldBase & {
      type: 'SELECT' | 'MULTI_SELECT';
      options: BookingFieldOption[];
    })
  | (BookingFieldBase & {
      type: 'BOOLEAN';
    });

export interface ServicePackage {
  id: string;
  name: string;
  description?: string | null;
  active: boolean;
  displayOrder?: number | null;
  estimatedDurationMinutes?: number | null;
  inclusions?: string[] | null;
}

export interface DynamicServiceBookingConfig {
  schemaVersion: number;
  categoryId: number;
  taskId: number;
  supportsInstant: boolean;
  supportsScheduled: boolean;
  fields: DynamicBookingField[];
  /** Sent by the backend when scheduling is switched on. */
  scheduling?: {
    minimum_advance_seconds?: number;
    horizon_seconds?: number;
  } | null;
}

export type ServiceBookingConfig =
  DynamicServiceBookingConfig &
    (
      | {
          pricingModel: 'HOURLY';
          duration: BookingNumericConstraint;
        }
      | {
          pricingModel: 'FIXED';
        }
      | {
          pricingModel: 'QUANTITY';
          quantity: BookingNumericConstraint;
        }
      | {
          pricingModel: 'PACKAGE';
          packages: ServicePackage[];
        }
    );

export type BookingFieldValue =
  | string
  | number
  | boolean
  | string[]
  | null;

export interface DynamicBookingDraft {
  categoryId: number;
  taskId: number;
  schemaVersion: number;
  durationHours?: number;
  quantity?: number;
  packageId?: string;
  fieldValues: Record<string, BookingFieldValue>;
}

export type DynamicBookingErrors = Record<string, string>;